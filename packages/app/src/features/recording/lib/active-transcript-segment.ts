import type { RecordingTranscriptSegmentView } from "../types";

/**
 * Index of the cue containing `currentTimeSeconds`, or null when none match.
 * Prefer the last matching cue when ranges overlap.
 */
export function findActiveTranscriptSegmentIndex(
  segments: readonly RecordingTranscriptSegmentView[],
  currentTimeSeconds: number,
): number | null {
  if (!Number.isFinite(currentTimeSeconds) || currentTimeSeconds < 0) return null;

  let active: number | null = null;
  for (let i = 0; i < segments.length; i += 1) {
    const segment = segments[i]!;
    if (currentTimeSeconds >= segment.start && currentTimeSeconds < segment.end) {
      active = i;
    }
  }
  return active;
}
