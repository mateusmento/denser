import type { ArtifactId, CreateRecordingInput, TranscriptionId, UserId } from "@denser/contracts";
import { deleteAttachmentRow } from "../attachments/repository.js";
import * as artifactRepository from "../artifacts/repository.js";
import { resolveArtifactFiling } from "../artifacts/resolve-artifact-filing.js";
import { getPort } from "../../ports/container.js";
import { enqueueTranscriptionJobInTx } from "../../ports/enqueue-transcription-job.js";
import { recordingReactionService } from "../reactions/routes.js";
import { requireArtifactAccess } from "../tenancy/access.js";
import { generateRecordingThumbnail } from "./generate-thumbnail.js";
import { toRecordingView, toTranscriptionView, transcriptionEmbedFromRow } from "./mapper.js";
import * as recordingRepository from "./repository.js";
import { canHardDeleteRecording, eraseRecordingArtifact } from "./teardown.js";

async function mapRecording(
  artifactRow: NonNullable<Awaited<ReturnType<typeof requireArtifactAccess>>>,
  viewerId: UserId,
) {
  const recordingRow = await recordingRepository.findRecordingByArtifactId(artifactRow.id);
  if (!recordingRow) return null;
  const transcriptionRow = recordingRow.transcriptionId
    ? await recordingRepository.findTranscriptionById(recordingRow.transcriptionId)
    : null;
  const blobStore = getPort("blobStore");
  const url = await blobStore.getUrl(recordingRow.storageKey);
  const thumbnailUrl = recordingRow.thumbnailStorageKey
    ? await blobStore.getUrl(recordingRow.thumbnailStorageKey)
    : null;
  const reactions = await recordingReactionService.loadAggregatesForRecording(
    artifactRow.id,
    viewerId,
  );
  return toRecordingView(artifactRow, recordingRow, url, thumbnailUrl, reactions, transcriptionRow);
}

export async function createRecording(userId: UserId, input: CreateRecordingInput) {
  const attachmentRow = await recordingRepository.findAttachmentById(input.attachmentId);
  if (!attachmentRow || attachmentRow.uploadedBy !== userId) {
    return { ok: false as const, reason: "not_found" as const };
  }
  if ((await recordingRepository.countAttachmentJoins(attachmentRow.id)) > 0) {
    return { ok: false as const, reason: "attachment_in_use" as const };
  }

  const filingResult = await resolveArtifactFiling(userId, {
    spaceId: input.spaceId,
    locationKind: input.locationKind,
    locationId: input.locationId,
  });
  if (!filingResult.ok) {
    return {
      ok: false as const,
      reason:
        filingResult.reason === "invalid_location"
          ? ("invalid_location" as const)
          : ("not_found" as const),
    };
  }
  const { filing } = filingResult;

  const title =
    input.title?.trim() || attachmentRow.originalFilename.replace(/\.[^.]+$/, "") || "Recording";

  const artifactRow = await artifactRepository.insertRecordingArtifact({
    title,
    spaceId: filing.spaceId,
    rootSpaceId: filing.rootSpaceId,
    createdBy: userId,
    locationKind: filing.locationKind,
    locationId: filing.locationId,
  });

  const recordedAt = input.recordedAt ? new Date(input.recordedAt) : new Date();
  if (!attachmentRow.storageKey) {
    return { ok: false as const, reason: "not_found" as const };
  }
  await recordingRepository.insertRecordingRow({
    artifactId: artifactRow.id,
    storageKey: attachmentRow.storageKey,
    mimeType: attachmentRow.mimeType,
    originalFilename: attachmentRow.originalFilename,
    byteSize: attachmentRow.byteSize,
    recordedAt,
    recordedBy: userId,
  });

  // Transfer ownership: drop attachment metadata row; keep object bytes.
  await deleteAttachmentRow(attachmentRow.id);

  await generateRecordingThumbnail(artifactRow.id);

  const recording = await mapRecording(artifactRow, userId);
  if (!recording) {
    return { ok: false as const, reason: "not_found" as const };
  }
  return { ok: true as const, recording };
}

export async function getRecording(userId: UserId, artifactId: ArtifactId) {
  const artifactRow = await requireArtifactAccess(userId, artifactId);
  if (!artifactRow || artifactRow.kind !== "recording") {
    return { ok: false as const, reason: "not_found" as const };
  }
  const recording = await mapRecording(artifactRow, userId);
  if (!recording) {
    return { ok: false as const, reason: "not_found" as const };
  }
  return { ok: true as const, recording };
}

export async function getRecordingTranscription(userId: UserId, artifactId: ArtifactId) {
  const artifactRow = await requireArtifactAccess(userId, artifactId);
  if (!artifactRow || artifactRow.kind !== "recording") {
    return { ok: false as const, reason: "not_found" as const };
  }
  const recordingRow = await recordingRepository.findRecordingByArtifactId(artifactId);
  if (!recordingRow) {
    return { ok: false as const, reason: "not_found" as const };
  }
  const transcriptionRow = recordingRow.transcriptionId
    ? await recordingRepository.findTranscriptionById(recordingRow.transcriptionId)
    : null;
  return {
    ok: true as const,
    transcription: transcriptionEmbedFromRow(transcriptionRow),
  };
}

/**
 * On-demand transcription request (Q15). Sets pending + enqueues when idle;
 * idempotent when already pending. `regenerate` re-runs even when ready.
 * Enqueue joins the pending transaction (ADR 0004).
 */
export async function requestRecordingTranscription(
  userId: UserId,
  artifactId: ArtifactId,
  input: { regenerate?: boolean | undefined } = {},
) {
  const artifactRow = await requireArtifactAccess(userId, artifactId);
  if (!artifactRow || artifactRow.kind !== "recording") {
    return { ok: false as const, reason: "not_found" as const };
  }

  const marked = await recordingRepository.markTranscriptionPendingIfIdle(artifactId, {
    regenerate: input.regenerate === true,
    onBecamePending: (tx, id) => enqueueTranscriptionJobInTx(id, tx),
  });
  if (!marked) {
    return { ok: false as const, reason: "not_found" as const };
  }

  return {
    ok: true as const,
    transcription: transcriptionEmbedFromRow(marked.transcription),
  };
}

export async function getTranscriptionById(userId: UserId, transcriptionId: TranscriptionId) {
  const row = await recordingRepository.findTranscriptionById(transcriptionId);
  if (!row) {
    return { ok: false as const, reason: "not_found" as const };
  }

  // Authorize via any Recording that links this Transcription (Meeting path later).
  const recordingRow = await recordingRepository.findRecordingByTranscriptionId(transcriptionId);
  if (!recordingRow) {
    return { ok: false as const, reason: "not_found" as const };
  }
  const artifactRow = await requireArtifactAccess(userId, recordingRow.artifactId);
  if (!artifactRow || artifactRow.kind !== "recording") {
    return { ok: false as const, reason: "not_found" as const };
  }

  return {
    ok: true as const,
    transcription: toTranscriptionView(row),
  };
}

export async function deleteRecording(userId: UserId, artifactId: ArtifactId) {
  const artifactRow = await requireArtifactAccess(userId, artifactId);
  if (!artifactRow || artifactRow.kind !== "recording") {
    return { ok: false as const, reason: "not_found" as const };
  }
  if (!(await canHardDeleteRecording(userId, artifactRow))) {
    return { ok: false as const, reason: "forbidden" as const };
  }

  const erased = await eraseRecordingArtifact(artifactId);
  if (!erased) {
    return { ok: false as const, reason: "not_found" as const };
  }
  return { ok: true as const };
}
