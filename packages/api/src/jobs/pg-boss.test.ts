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

test("pg-boss is not started in unit-test process by default", () => {
  assert.equal(isPgBossStarted(), false);
});
