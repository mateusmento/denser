import type {
  ArtifactId,
  TranscriptionProvider,
  TranscriptionSegment,
} from "@denser/contracts";

/** Minimal recording shape the worker needs (avoids coupling tests to the DB row). */
export type TranscriptionJobRecording = {
  storageKey: string;
  mimeType: string;
  transcriptionStatus: string;
};

export type TranscriptionJobDeps = {
  findRecording: (artifactId: ArtifactId) => Promise<TranscriptionJobRecording | undefined>;
  markReady: (
    artifactId: ArtifactId,
    segments: TranscriptionSegment[],
  ) => Promise<unknown>;
  markFailed: (artifactId: ArtifactId) => Promise<unknown>;
  provider: TranscriptionProvider;
};

/**
 * Consume one transcription job: call the provider, then pending → ready|failed.
 * Skips when the row is missing or no longer pending.
 */
export async function processTranscriptionJob(
  recordingArtifactId: ArtifactId,
  deps: TranscriptionJobDeps,
): Promise<"ready" | "failed" | "skipped"> {
  const row = await deps.findRecording(recordingArtifactId);
  if (!row || row.transcriptionStatus !== "pending") return "skipped";

  try {
    const { segments } = await deps.provider.transcribe({
      recordingArtifactId,
      storageKey: row.storageKey,
      mimeType: row.mimeType,
    });
    const updated = await deps.markReady(recordingArtifactId, segments);
    return updated ? "ready" : "skipped";
  } catch {
    const updated = await deps.markFailed(recordingArtifactId);
    return updated ? "failed" : "skipped";
  }
}
