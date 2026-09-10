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
  /** Whether the viewer may compose (false for anonymous public). */
  canCompose: boolean;
  canPost: boolean;
  posting: boolean;
  errorMessage?: string;
  /** Present when compose is gated behind auth. */
  signInHref?: string;
};
