export type RecordingWatchSurfaceState = "loading" | "ready" | "error" | "not_found";

export type RecordingWatchSurfaceView = {
  state: RecordingWatchSurfaceState;
  title?: string;
  url?: string;
  errorMessage?: string;
};

export type RecordingCommentItemView = {
  id: string;
  authorName: string;
  displayContent: string;
  createdAt: string;
};

export type RecordingCommentsPanelView = {
  state: "idle" | "loading" | "ready" | "error";
  comments: readonly RecordingCommentItemView[];
  draft: string;
  canPost: boolean;
  posting: boolean;
  errorMessage?: string;
};
