import assert from "node:assert/strict";
import { test } from "node:test";
import type { TranscriptionStatus } from "@denser/contracts";
import { shouldEnqueueTranscription } from "./transcription.js";

test("shouldEnqueueTranscription: none and failed enqueue", () => {
  assert.equal(shouldEnqueueTranscription("none"), true);
  assert.equal(shouldEnqueueTranscription("failed"), true);
});

test("shouldEnqueueTranscription: pending and ready are idempotent no-ops", () => {
  assert.equal(shouldEnqueueTranscription("pending"), false);
  assert.equal(shouldEnqueueTranscription("ready"), false);
});

test("shouldEnqueueTranscription: covers every status", () => {
  const statuses: TranscriptionStatus[] = ["none", "pending", "ready", "failed"];
  for (const status of statuses) {
    assert.equal(typeof shouldEnqueueTranscription(status), "boolean");
  }
});
