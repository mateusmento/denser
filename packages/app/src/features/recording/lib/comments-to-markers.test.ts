import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { commentsToVideoPlayerMarkers } from "./comments-to-markers.js";

describe("commentsToVideoPlayerMarkers", () => {
  it("keeps only timed comments", () => {
    const markers = commentsToVideoPlayerMarkers([
      {
        id: "c1",
        authorName: "A",
        displayContent: "untimed",
        createdAt: "2026-01-01T00:00:00.000Z",
        timeOffsetMs: null,
      },
      {
        id: "c2",
        authorName: "A",
        displayContent: "at playhead",
        createdAt: "2026-01-01T00:00:00.000Z",
        timeOffsetMs: 15_000,
      },
    ]);
    assert.deepEqual(markers, [
      {
        id: "c2",
        timeOffsetMs: 15_000,
        kind: "comment",
        label: "at playhead",
      },
    ]);
  });
});
