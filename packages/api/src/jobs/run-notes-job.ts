import type { ArtifactId, EnqueueNotesJob, TipTapDoc, TranscriptionId } from "@denser/contracts";
import { getPort } from "../ports/container.js";
import * as recordingRepository from "../domains/recordings/repository.js";
import * as documentRepository from "../domains/documents/repository.js";
import * as artifactRepository from "../domains/artifacts/repository.js";
import { toTranscriptionSegments } from "../domains/recordings/mapper.js";

export type NotesJobInput = Parameters<EnqueueNotesJob>[0];

const NOTES_STATUS_FIELD = "notesGenerateStatus";

async function markStatus(
  notesArtifactId: ArtifactId,
  status: "ready" | "failed",
  extras?: { body?: TipTapDoc; title?: string },
): Promise<void> {
  const current = await documentRepository.findDocumentBody(notesArtifactId);
  if (!current) return;

  await documentRepository.updateDocumentBody({
    artifactId: notesArtifactId,
    ...(extras?.body !== undefined ? { body: extras.body } : {}),
    fields: {
      ...(current.fields ?? {}),
      [NOTES_STATUS_FIELD]: status,
    },
  });

  // Always bump artifact version so open editors / caches notice Notes finished
  // (body-only writes used to leave clients stuck on an empty draft + new title).
  const artifactRow = await artifactRepository.findArtifactById(notesArtifactId);
  if (artifactRow) {
    await artifactRepository.updateArtifactWithVersion({
      artifactId: notesArtifactId,
      expectedVersion: artifactRow.version,
      title: extras?.title?.trim() ? extras.title : artifactRow.title,
    });
  }
}

/**
 * Consume one Notes job: require ready Transcription + Notes Document, call NotesProvider,
 * update the same Document body and status fields.
 */
export async function runNotesJob(input: NotesJobInput): Promise<"ready" | "failed" | "skipped"> {
  const notesArtifactId = input.notesArtifactId as ArtifactId | undefined;
  if (!notesArtifactId) return "failed";

  try {
    const transcription = await recordingRepository.findTranscriptionById(
      input.transcriptionId as TranscriptionId,
    );
    if (!transcription || transcription.status !== "ready") return "skipped";

    const { title, body } = await getPort("notesProvider").generate({
      transcriptionId: transcription.id,
      segments: toTranscriptionSegments(transcription.segments),
    });

    await markStatus(notesArtifactId, "ready", { body: body as TipTapDoc, title });
    return "ready";
  } catch (error) {
    console.error("[notes] job failed", input.transcriptionId, error);
    try {
      await markStatus(notesArtifactId, "failed");
    } catch (markError) {
      console.error("[notes] failed to mark failed status", notesArtifactId, markError);
    }
    return "failed";
  }
}
