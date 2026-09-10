export type RecordingWatchSurfaceState = "loading" | "ready" | "error" | "not_found";

export type RecordingWatchSurfaceView = {
  state: RecordingWatchSurfaceState;
  title?: string;
  url?: string;
  errorMessage?: string;
};
