import type {
  ArtifactId,
  GenerateNotesInput,
  NotesGenerateStatus,
  TranscriptionId,
  UserId,
} from "@denser/contracts";
import { and, eq, sql } from "drizzle-orm";
import { db } from "../../db/client.js";
import { artifact } from "../../db/schema/artifact.js";
import { document } from "../../db/schema/document.js";
import { createDocument } from "../documents/service.js";
import * as documentRepository from "../documents/repository.js";
import * as artifactRepository from "../artifacts/repository.js";
import * as recordingRepository from "../recordings/repository.js";
import { findDocumentTypeByKey } from "../workflows/repository.js";
import { requireArtifactAccess } from "../tenancy/access.js";
import { getPort } from "../../ports/container.js";

const NOTES_STATUS_FIELD = "notesGenerateStatus";

function statusFromFields(fields: Record<string, unknown> | null | undefined): NotesGenerateStatus {
  const value = fields?.[NOTES_STATUS_FIELD];
  if (value === "pending" || value === "ready" || value === "failed" || value === "idle") {
    return value;
  }
  return "idle";
}

export async function findNotesDocumentForTranscription(
  hostArtifactId: ArtifactId,
  transcriptionId: TranscriptionId,
): Promise<{ artifactId: ArtifactId } | null> {
  const [row] = await db
    .select({ artifactId: artifact.id })
    .from(artifact)
    .innerJoin(document, eq(document.artifactId, artifact.id))
    .where(
      and(
        eq(artifact.kind, "document"),
        eq(artifact.locationKind, "artifact"),
        eq(artifact.locationId, hostArtifactId),
        sql`${document.fields}->>'originTranscriptionId' = ${transcriptionId}`,
      ),
    )
    .limit(1);

  return row ? { artifactId: row.artifactId } : null;
}

async function markNotesPending(notesArtifactId: ArtifactId): Promise<void> {
  const current = await documentRepository.findDocumentBody(notesArtifactId);
  if (!current) return;
  await documentRepository.updateDocumentBody({
    artifactId: notesArtifactId,
    fields: {
      ...(current.fields ?? {}),
      [NOTES_STATUS_FIELD]: "pending",
    },
  });
}

/** Read Notes summary for a Recording when a Notes Document already exists. */
export async function getRecordingNotes(userId: UserId, recordingArtifactId: ArtifactId) {
  const host = await requireArtifactAccess(userId, recordingArtifactId);
  if (!host || host.kind !== "recording") {
    return { ok: false as const, reason: "not_found" as const };
  }

  const recordingRow = await recordingRepository.findRecordingByArtifactId(host.id);
  if (!recordingRow?.transcriptionId) {
    return { ok: true as const, notes: null };
  }

  const existing = await findNotesDocumentForTranscription(host.id, recordingRow.transcriptionId);
  if (!existing) {
    return { ok: true as const, notes: null };
  }

  const [artifactRow, documentRow] = await Promise.all([
    artifactRepository.findArtifactById(existing.artifactId),
    documentRepository.findDocumentBody(existing.artifactId),
  ]);
  if (!artifactRow || !documentRow) {
    return { ok: true as const, notes: null };
  }

  return {
    ok: true as const,
    notes: {
      notesArtifactId: artifactRow.id,
      status: statusFromFields(documentRow.fields),
      title: artifactRow.title,
    },
  };
}

/**
 * On-demand Notes generate (Recording or Meeting-room hosted).
 * Requires ready Transcription; creates or regenerates the same Notes Document.
 */
export async function generateNotes(userId: UserId, input: GenerateNotesInput) {
  const host = await requireArtifactAccess(userId, input.hostArtifactId);
  if (!host || (host.kind !== "recording" && host.kind !== "meeting_room")) {
    return { ok: false as const, reason: "not_found" as const };
  }

  const transcription = await recordingRepository.findTranscriptionById(input.transcriptionId);
  if (!transcription || transcription.status !== "ready") {
    return { ok: false as const, reason: "transcription_not_ready" as const };
  }

  if (host.kind === "recording") {
    const recordingRow = await recordingRepository.findRecordingByArtifactId(host.id);
    if (!recordingRow || recordingRow.transcriptionId !== transcription.id) {
      return { ok: false as const, reason: "not_found" as const };
    }
  }

  let notesArtifactId = input.notesArtifactId;

  if (notesArtifactId) {
    const notesArtifact = await requireArtifactAccess(userId, notesArtifactId);
    if (
      !notesArtifact ||
      notesArtifact.kind !== "document" ||
      notesArtifact.locationKind !== "artifact" ||
      notesArtifact.locationId !== host.id
    ) {
      return { ok: false as const, reason: "not_found" as const };
    }
  } else {
    const existing = await findNotesDocumentForTranscription(host.id, transcription.id);
    if (existing) {
      notesArtifactId = existing.artifactId;
    } else {
      const notesType =
        host.rootSpaceId != null
          ? await findDocumentTypeByKey(host.rootSpaceId, "notes")
          : null;
      const created = await createDocument(userId, {
        title: "Meeting notes",
        locationKind: "artifact",
        locationId: host.id,
        ...(notesType
          ? { documentTypeId: notesType.id }
          : { documentTypeKey: "notes" as const }),
        properties: { originTranscriptionId: transcription.id },
      });
      if (!created.ok) {
        return { ok: false as const, reason: created.reason };
      }
      notesArtifactId = created.document.id;
    }
  }

  await markNotesPending(notesArtifactId);
  await getPort("enqueueNotesJob")({
    transcriptionId: transcription.id,
    hostArtifactId: host.id,
    notesArtifactId,
  });

  // Persist Notes link on Meeting when hosted on the room.
  if (host.kind === "meeting_room") {
    const { findMeetingByTranscriptionId, updateMeetingLinks } = await import(
      "../meetings/repository.js"
    );
    const meetingRow = await findMeetingByTranscriptionId(transcription.id);
    if (meetingRow && meetingRow.meetingRoomArtifactId === host.id) {
      await updateMeetingLinks(meetingRow.id, { notesArtifactId });
    }
  }

  return {
    ok: true as const,
    notesArtifactId,
    status: "pending" as const,
  };
}
