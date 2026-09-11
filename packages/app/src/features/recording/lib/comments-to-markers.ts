import type { VideoPlayerMarker } from "@/modules/media";
import type { RecordingCommentItemView } from "../types";

/** Map timed comments onto scrubber markers (issue 33). */
export function commentsToVideoPlayerMarkers(
  comments: readonly RecordingCommentItemView[],
): VideoPlayerMarker[] {
  return comments.flatMap((comment) => {
    if (comment.timeOffsetMs == null || comment.timeOffsetMs < 0) return [];
    return [
      {
        id: comment.id,
        timeOffsetMs: comment.timeOffsetMs,
        kind: "comment" as const,
        label: comment.displayContent,
      },
    ];
  });
}
