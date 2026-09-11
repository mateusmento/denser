import type { ArtifactId, EnqueueTranscriptionJob } from "@denser/contracts";
import { getPort } from "./container.js";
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

/** Production wiring: repository + registered TranscriptionProvider. */
export async function runTranscriptionJob(recordingArtifactId: ArtifactId): Promise<void> {
  await processTranscriptionJob(recordingArtifactId, {
    findRecording: loadJobRecording,
    markReady: recordingRepository.markTranscriptionReady,
    markFailed: recordingRepository.markTranscriptionFailed,
    provider: getPort("transcriptionProvider"),
  });
}

/**
 * Schedule transcription in-process. Resolves immediately so the request
 * path can return `pending`; the worker updates ready/failed asynchronously.
 */
export const enqueueTranscriptionJob: EnqueueTranscriptionJob = async ({
  recordingArtifactId,
}) => {
  runTranscriptionJob(recordingArtifactId).catch((error: unknown) => {
    console.error("[transcription] job crashed", recordingArtifactId, error);
  });
};
