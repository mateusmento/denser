import assert from "node:assert/strict";
import { test } from "node:test";
import type { ArtifactId, UserId } from "@denser/contracts";
import { createRecordingReactionService } from "./recording-service.js";
import { createInMemoryRecordingReactionRepository } from "./recording-testing.js";

const RECORDING = "00000000-0000-4000-8000-000000000020" as ArtifactId;
const OTHER = "00000000-0000-4000-8000-000000000021" as ArtifactId;
const ALICE = "00000000-0000-4000-8000-00000000000a" as UserId;
const BOB = "00000000-0000-4000-8000-00000000000b" as UserId;

function makeHarness() {
  const { repo, seedRecording } = createInMemoryRecordingReactionRepository();
  seedRecording(RECORDING);
  seedRecording(OTHER);
  const service = createRecordingReactionService({
    repo,
    access: async () => true,
  });
  return { service };
}

test("recording toggleReaction adds then removes for same user", async () => {
  const h = makeHarness();
  const added = await h.service.toggleReaction(ALICE, RECORDING, "👍");
  assert.equal(added.ok, true);
  if (!added.ok) return;
  assert.equal(added.action, "added");
  assert.deepEqual(added.reactions, [{ emoji: "👍", count: 1, reactedByMe: true }]);

  const removed = await h.service.toggleReaction(ALICE, RECORDING, "👍");
  assert.equal(removed.ok, true);
  if (!removed.ok) return;
  assert.equal(removed.action, "removed");
  assert.deepEqual(removed.reactions, []);
});

test("recording toggleReaction allows multiple users on same emoji", async () => {
  const h = makeHarness();
  await h.service.toggleReaction(ALICE, RECORDING, "✅");
  const bob = await h.service.toggleReaction(BOB, RECORDING, "✅");
  assert.equal(bob.ok, true);
  if (!bob.ok) return;
  assert.deepEqual(bob.reactions, [{ emoji: "✅", count: 2, reactedByMe: true }]);
});

test("recording toggleReaction returns not_found without access", async () => {
  const { repo, seedRecording } = createInMemoryRecordingReactionRepository();
  seedRecording(RECORDING);
  const service = createRecordingReactionService({
    repo,
    access: async () => false,
  });
  assert.deepEqual(await service.toggleReaction(ALICE, RECORDING, "👍"), {
    ok: false,
    reason: "not_found",
  });
});

test("recording toggleReaction allows authenticated opener (Q8)", async () => {
  const { repo, seedRecording } = createInMemoryRecordingReactionRepository();
  seedRecording(RECORDING);
  const service = createRecordingReactionService({
    repo,
    access: async (_userId, recordingId) => recordingId === RECORDING,
  });
  const result = await service.toggleReaction(ALICE, RECORDING, "❤️");
  assert.equal(result.ok, true);
  if (!result.ok) return;
  assert.equal(result.action, "added");
});

test("recording toggleReaction rejects when opener check fails (no anon/guest mutate)", async () => {
  const { repo, seedRecording } = createInMemoryRecordingReactionRepository();
  seedRecording(RECORDING);
  const service = createRecordingReactionService({
    repo,
    access: async () => false,
  });
  assert.deepEqual(await service.toggleReaction(ALICE, RECORDING, "🎉"), {
    ok: false,
    reason: "not_found",
  });
});

test("loadAggregatesForRecordings returns empty arrays without reactions", async () => {
  const h = makeHarness();
  await h.service.toggleReaction(ALICE, RECORDING, "👍");
  const map = await h.service.loadAggregatesForRecordings([RECORDING, OTHER], ALICE);
  assert.deepEqual(map.get(RECORDING), [{ emoji: "👍", count: 1, reactedByMe: true }]);
  assert.deepEqual(map.get(OTHER), []);
});

test("loadCountsForRecordings sums rows per recording", async () => {
  const h = makeHarness();
  await h.service.toggleReaction(ALICE, RECORDING, "👍");
  await h.service.toggleReaction(BOB, RECORDING, "🎉");
  const counts = await h.service.loadCountsForRecordings([RECORDING, OTHER]);
  assert.equal(counts.get(RECORDING), 2);
  assert.equal(counts.get(OTHER), 0);
});
