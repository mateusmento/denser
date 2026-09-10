/** Position of a timed marker as 0–100% along the scrubber, or null if invalid. */
export function markerPercentOfDuration(
  timeOffsetMs: number,
  durationSeconds: number,
): number | null {
  if (!(durationSeconds > 0) || !Number.isFinite(timeOffsetMs) || timeOffsetMs < 0) {
    return null;
  }
  return Math.min(100, (timeOffsetMs / 1000 / durationSeconds) * 100);
}
