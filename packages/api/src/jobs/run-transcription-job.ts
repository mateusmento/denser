import type { ArtifactId } from "@denser/contracts";
import { getPort } from "../ports/container.js";
import { processTranscriptionJob } from "../domains/recordings/transcription-worker.js";
import * as recordingRepository from "../domains/recordings/repository.js";

async function loadJobRecording(artifactId: ArtifactId) {
  const recordingRow = await recordingRepository.findRecordingByArtifactId(artifactId);
  if (!recordingRow) return undefined;
  const transcriptionRow = recordingRow.transcriptionId
    ? await recordingRepository.findTranscriptionById(recordingRow.transcriptionId)
    : undefined;
  return {
    storageKey: recordingRow.storageKey,
    mimeType: recordingRow.mimeType,
    transcriptionStatus: transcriptionRow?.status ?? "none",
  };
}

/** Consume one transcription job (provider → ready|failed). */
export async function runTranscriptionJob(recordingArtifactId: ArtifactId): Promise<void> {
  await processTranscriptionJob(recordingArtifactId, {
    findRecording: loadJobRecording,
    markReady: recordingRepository.markTranscriptionReady,
    markFailed: recordingRepository.markTranscriptionFailed,
    provider: getPort("transcriptionProvider"),
  });
}
