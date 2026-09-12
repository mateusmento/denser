import assert from "node:assert/strict";
import { test } from "node:test";
import {
  formatCueTimestamp,
  isTimedCueSeekable,
  timedCueDisplayLabel,
} from "./timed-cue-label.js";

test("formatCueTimestamp pads minutes and seconds", () => {
  assert.equal(formatCueTimestamp(0), "0:00");
  assert.equal(formatCueTimestamp(65), "1:05");
  assert.equal(formatCueTimestamp(3661), "1:01:01");
});

test("timedCueDisplayLabel prefers explicit label then start", () => {
  assert.equal(timedCueDisplayLabel({ label: "Intro", start: 12 }), "Intro");
  assert.equal(timedCueDisplayLabel({ label: null, start: 12 }), "0:12");
  assert.equal(timedCueDisplayLabel({}), "cue");
});

test("isTimedCueSeekable requires non-negative finite start", () => {
  assert.equal(isTimedCueSeekable({ start: 0 }), true);
  assert.equal(isTimedCueSeekable({ start: null }), false);
  assert.equal(isTimedCueSeekable({ start: -1 }), false);
});
