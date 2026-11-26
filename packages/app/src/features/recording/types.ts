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
  /** Milliseconds from media start when posted at playhead. */
  timeOffsetMs: number | null;
};

export type RecordingCommentsPanelView = {
  state: "idle" | "loading" | "ready" | "error";
  comments: readonly RecordingCommentItemView[];
  draft: string;
  /** Whether the viewer may compose (false for anonymous public). */
  canCompose: boolean;
  canPost: boolean;
  posting: boolean;
  /** Stamp the next comment with the current playhead when true. */
  stampAtPlayhead: boolean;
  /** Formatted playhead label when stamping (e.g. "1:23"). */
  playheadLabel?: string;
  errorMessage?: string;
  /** Present when compose is gated behind auth. */
  signInHref?: string;
};

export type RecordingTranscriptSegmentView = {
  cueId: string;
  start: number;
  end: number;
  text: string;
};

/** Presentational view-model for on-demand transcript request + status. */
export type RecordingTranscriptPanelView = {
  state: "loading" | "error" | "none" | "pending" | "ready" | "failed";
  segments: readonly RecordingTranscriptSegmentView[];
  /** Gate the request/retry/regenerate CTAs — only when the viewer can open the Recording. */
  canRequest: boolean;
  requesting: boolean;
  errorMessage?: string;
};
