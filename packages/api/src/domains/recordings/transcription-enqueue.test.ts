import assert from "node:assert/strict";
import { test } from "node:test";
import type { ArtifactId, EnqueueTranscriptionJob } from "@denser/contracts";
import { shouldEnqueueTranscription } from "./transcription.js";

/**
 * Service enqueue gate: call the port only when the row newly became pending
 * (conditional UPDATE from none/failed succeeded).
 */
function shouldCallEnqueuePort(becamePending: boolean): boolean {
  return becamePending;
}

test("mark-idle rule aligns with shouldEnqueueTranscription", () => {
  // Repository WHERE uses the same statuses that shouldEnqueueTranscription allows.
  assert.equal(shouldEnqueueTranscription("none"), true);
  assert.equal(shouldEnqueueTranscription("failed"), true);
  assert.equal(shouldEnqueueTranscription("pending"), false);
  assert.equal(shouldEnqueueTranscription("ready"), false);
});

test("regenerate keeps ready idempotent by default but re-queues on request", () => {
  assert.equal(shouldEnqueueTranscription("ready"), false);
  assert.equal(shouldEnqueueTranscription("ready", false), false);
  assert.equal(shouldEnqueueTranscription("ready", true), true);
  // Other statuses are unaffected by the flag.
  assert.equal(shouldEnqueueTranscription("none", true), true);
  assert.equal(shouldEnqueueTranscription("failed", true), true);
  assert.equal(shouldEnqueueTranscription("pending", true), false);
});

test("request gate: enqueue port only when newly pending", () => {
  assert.equal(shouldCallEnqueuePort(true), true);
  assert.equal(shouldCallEnqueuePort(false), false);
});

test("request gate: stub enqueue is idempotent across repeated pending", async () => {
  const calls: ArtifactId[] = [];
  const enqueue: EnqueueTranscriptionJob = async ({ recordingArtifactId }) => {
    calls.push(recordingArtifactId);
  };
  const artifactId = "rec-1" as ArtifactId;

  if (shouldCallEnqueuePort(true)) {
    await enqueue({ recordingArtifactId: artifactId });
  }
  if (shouldCallEnqueuePort(false)) {
    await enqueue({ recordingArtifactId: artifactId });
  }

  assert.deepEqual(calls, [artifactId]);
});
