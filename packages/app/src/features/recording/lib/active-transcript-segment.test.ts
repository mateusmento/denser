import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { findActiveTranscriptSegmentIndex } from "./active-transcript-segment.js";

const segments = [
  { start: 0, end: 4, text: "a" },
  { start: 4, end: 9, text: "b" },
  { start: 72, end: 78, text: "c" },
];

describe("findActiveTranscriptSegmentIndex", () => {
  it("returns null when outside all cues", () => {
    assert.equal(findActiveTranscriptSegmentIndex(segments, 50), null);
    assert.equal(findActiveTranscriptSegmentIndex(segments, -1), null);
  });

  it("returns the cue that contains the playhead", () => {
    assert.equal(findActiveTranscriptSegmentIndex(segments, 0), 0);
    assert.equal(findActiveTranscriptSegmentIndex(segments, 3.9), 0);
    assert.equal(findActiveTranscriptSegmentIndex(segments, 4), 1);
    assert.equal(findActiveTranscriptSegmentIndex(segments, 75), 2);
  });

  it("uses end-exclusive ranges", () => {
    assert.equal(findActiveTranscriptSegmentIndex(segments, 9), null);
  });
});
