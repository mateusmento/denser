import type { TranscriptionStatus } from "@denser/contracts";

/**
 * Whether a transcription request should enqueue a new job.
 * Pending is an idempotent no-op; none/failed start (or retry) work; ready only
 * re-queues when regenerate is requested.
 */
export function shouldEnqueueTranscription(
  status: TranscriptionStatus,
  regenerate = false,
): boolean {
  if (status === "ready") return regenerate;
  return status === "none" || status === "failed";
}
