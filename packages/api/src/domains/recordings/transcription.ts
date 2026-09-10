import type { TranscriptionStatus } from "@denser/contracts";

/**
 * Whether a transcription request should enqueue a new job.
 * Pending/ready are idempotent no-ops; none/failed start (or retry) work.
 */
export function shouldEnqueueTranscription(status: TranscriptionStatus): boolean {
  return status === "none" || status === "failed";
}
