/** Format cue start seconds as m:ss (or h:mm:ss when ≥ 1h). */
export function formatCueTimestamp(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "—";
  const total = Math.floor(seconds);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (hours > 0) return `${hours}:${pad(minutes)}:${pad(secs)}`;
  return `${minutes}:${pad(secs)}`;
}

export function timedCueDisplayLabel(attrs: {
  label?: string | null;
  start?: number | null;
  cueId?: string | null;
}): string {
  if (typeof attrs.label === "string" && attrs.label.trim()) return attrs.label.trim();
  if (typeof attrs.start === "number" && Number.isFinite(attrs.start)) {
    return formatCueTimestamp(attrs.start);
  }
  return "cue";
}

export function isTimedCueSeekable(attrs: {
  start?: number | null;
}): attrs is { start: number } {
  return typeof attrs.start === "number" && Number.isFinite(attrs.start) && attrs.start >= 0;
}
