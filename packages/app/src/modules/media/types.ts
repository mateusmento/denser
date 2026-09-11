export type VideoPlayerMarkerKind = "comment" | "reaction";

export type VideoPlayerMarker = {
  id: string;
  /** Milliseconds from media start. */
  timeOffsetMs: number;
  kind: VideoPlayerMarkerKind;
  label?: string;
};

/** Imperative handle exposed by VideoPlayer for container bridges. */
export type VideoPlayerHandle = {
  seekTo: (seconds: number) => void;
  getCurrentTime: () => number;
};
