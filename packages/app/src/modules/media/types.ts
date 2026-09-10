/** Timed social marker on the player scrubber (read-only until issue 33). */
export type VideoPlayerMarkerKind = "comment" | "reaction";

export type VideoPlayerMarker = {
  id: string;
  /** Milliseconds from media start. API `timeOffset` stub — wire in issue 33. */
  timeOffsetMs: number;
  kind: VideoPlayerMarkerKind;
  label?: string;
};
