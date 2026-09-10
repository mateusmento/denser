import type { ArtifactId, EnqueueTranscriptionJob } from "@denser/contracts";
import { getPort } from "./container.js";
import { processTranscriptionJob } from "../domains/recordings/transcription-worker.js";
import * as recordingRepository from "../domains/recordings/repository.js";

/** Production wiring: repository + registered TranscriptionProvider. */
export async function runTranscriptionJob(recordingArtifactId: ArtifactId): Promise<void> {
  await processTranscriptionJob(recordingArtifactId, {
    findRecording: recordingRepository.findRecordingByArtifactId,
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
