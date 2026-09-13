import assert from "node:assert/strict";
import { test } from "node:test";
import { isPgBossStarted } from "../jobs/pg-boss.js";
import { NOTES_QUEUE, TRANSCRIPTION_QUEUE } from "../jobs/queues.js";

test("transcription queue name is stable", () => {
  assert.equal(TRANSCRIPTION_QUEUE, "transcription");
});

test("notes queue name is stable", () => {
  assert.equal(NOTES_QUEUE, "notes-generate");
});

test("meeting empty auto-end queue name is stable", async () => {
  const { MEETING_EMPTY_AUTO_END_QUEUE } = await import("./queues.js");
  assert.equal(MEETING_EMPTY_AUTO_END_QUEUE, "meeting-empty-auto-end");
});

test("pg-boss is not started in unit-test process by default", () => {
  assert.equal(isPgBossStarted(), false);
});
