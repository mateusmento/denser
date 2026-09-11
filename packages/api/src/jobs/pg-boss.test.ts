import assert from "node:assert/strict";
import { test } from "node:test";
import { isPgBossStarted } from "../jobs/pg-boss.js";
import { TRANSCRIPTION_QUEUE } from "../jobs/queues.js";

test("transcription queue name is stable", () => {
  assert.equal(TRANSCRIPTION_QUEUE, "transcription");
});

test("pg-boss is not started in unit-test process by default", () => {
  assert.equal(isPgBossStarted(), false);
});
