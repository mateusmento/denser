export type RecordingReactionView = {
  emoji: string;
  count: number;
  mine: boolean;
};

export type RecordingWatchSurfaceState = "loading" | "ready" | "error" | "not_found";

export type RecordingWatchSurfaceView = {
  state: RecordingWatchSurfaceState;
  title?: string;
  url?: string;
  reactions?: readonly RecordingReactionView[];
  errorMessage?: string;
};
