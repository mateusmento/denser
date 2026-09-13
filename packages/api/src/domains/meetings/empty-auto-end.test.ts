import assert from "node:assert/strict";
import { test } from "node:test";
import { meetingEmptyAutoEndGraceSeconds } from "./empty-auto-end.js";

test("grace defaults to 45 when unset", () => {
  assert.equal(meetingEmptyAutoEndGraceSeconds(undefined), 45);
  assert.equal(meetingEmptyAutoEndGraceSeconds(""), 45);
  assert.equal(meetingEmptyAutoEndGraceSeconds("nope"), 45);
});

test("grace clamps between 5 and 300", () => {
  assert.equal(meetingEmptyAutoEndGraceSeconds("1"), 5);
  assert.equal(meetingEmptyAutoEndGraceSeconds("45"), 45);
  assert.equal(meetingEmptyAutoEndGraceSeconds("60"), 60);
  assert.equal(meetingEmptyAutoEndGraceSeconds("999"), 300);
});
