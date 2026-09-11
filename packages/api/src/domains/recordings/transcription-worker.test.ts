import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  ArtifactId,
  TranscriptionProvider,
  TranscriptionSegment,
} from "@denser/contracts";
import {
  processTranscriptionJob,
  type TranscriptionJobDeps,
  type TranscriptionJobRecording,
} from "./transcription-worker.js";

function pendingRecording(
  overrides: Partial<TranscriptionJobRecording> = {},
): TranscriptionJobRecording {
  return {
    storageKey: "space/rec-1.webm",
    mimeType: "video/webm",
    transcriptionStatus: "pending",
    ...overrides,
  };
}

function createDeps(overrides: Partial<TranscriptionJobDeps> = {}): {
  deps: TranscriptionJobDeps;
  ready: Array<{ id: ArtifactId; segments: TranscriptionSegment[] }>;
  failed: ArtifactId[];
} {
  const ready: Array<{ id: ArtifactId; segments: TranscriptionSegment[] }> = [];
  const failed: ArtifactId[] = [];
  const provider: TranscriptionProvider = {
    async transcribe() {
      return {
        segments: [
          { cueId: "00000000-0000-4000-8000-0000000000b1", start: 0, end: 1, text: "ok" },
          { cueId: "00000000-0000-4000-8000-0000000000b2", start: 1, end: 2, text: "cue" },
        ],
      };
    },
  };
  const deps: TranscriptionJobDeps = {
    findRecording: async () => pendingRecording(),
    markReady: async (id, segments) => {
      ready.push({ id, segments });
      return { ok: true };
    },
    markFailed: async (id) => {
      failed.push(id);
      return { ok: true };
    },
    provider,
    ...overrides,
  };
  return { deps, ready, failed };
}

test("processTranscriptionJob: success marks ready with segments", async () => {
  const { deps, ready, failed } = createDeps();
  const outcome = await processTranscriptionJob("rec-1" as ArtifactId, deps);
  assert.equal(outcome, "ready");
  assert.equal(failed.length, 0);
  assert.deepEqual(ready, [
    {
      id: "rec-1",
      segments: [
        { cueId: "00000000-0000-4000-8000-0000000000b1", start: 0, end: 1, text: "ok" },
        { cueId: "00000000-0000-4000-8000-0000000000b2", start: 1, end: 2, text: "cue" },
      ],
    },
  ]);
});

test("processTranscriptionJob: provider failure marks failed", async () => {
  const { deps, ready, failed } = createDeps({
    provider: {
      async transcribe() {
        throw new Error("asr unavailable");
      },
    },
  });
  const outcome = await processTranscriptionJob("rec-1" as ArtifactId, deps);
  assert.equal(outcome, "failed");
  assert.equal(ready.length, 0);
  assert.deepEqual(failed, ["rec-1"]);
});

test("processTranscriptionJob: skips when not pending", async () => {
  const { deps, ready, failed } = createDeps({
    findRecording: async () => pendingRecording({ transcriptionStatus: "ready" }),
  });
  const outcome = await processTranscriptionJob("rec-1" as ArtifactId, deps);
  assert.equal(outcome, "skipped");
  assert.equal(ready.length, 0);
  assert.equal(failed.length, 0);
});

test("processTranscriptionJob: skips when recording missing", async () => {
  const { deps, ready, failed } = createDeps({
    findRecording: async () => undefined,
  });
  const outcome = await processTranscriptionJob("missing" as ArtifactId, deps);
  assert.equal(outcome, "skipped");
  assert.equal(ready.length, 0);
  assert.equal(failed.length, 0);
});
