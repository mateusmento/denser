import assert from "node:assert/strict";
import { test } from "node:test";
import type {
  ArtifactId,
  ArtifactLocationId,
  SpaceId,
  TranscriptionId,
  UserId,
} from "@denser/contracts";
import type { TranscriptionRow } from "../../db/schema/transcription.js";
import {
  toPublicRecordingTranscription,
  toRecordingTranscription,
  toRecordingView,
  toTranscriptionSegments,
} from "./mapper.js";

const artifactRow = {
  id: "a1" as ArtifactId,
  kind: "recording" as const,
  title: "Demo",
  spaceId: "s1" as SpaceId,
  rootSpaceId: "s1" as SpaceId,
  createdBy: "u1" as UserId,
  createdAt: new Date("2026-01-01T00:00:00.000Z"),
  updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  version: 1,
  locationKind: "space" as const,
  locationId: "s1" as ArtifactLocationId,
  publicFacing: false,
  publicShareToken: null,
};

const baseRecordingRow = {
  artifactId: "a1" as ArtifactId,
  storageKey: "s1/vid.webm",
  thumbnailStorageKey: "s1/vid.webm.thumb.jpg" as string | null,
  mimeType: "video/webm",
  originalFilename: "vid.webm",
  byteSize: 100,
  recordedAt: new Date("2026-01-01T00:00:00.000Z"),
  recordedBy: "u1" as UserId,
  transcriptionId: null as TranscriptionId | null,
};

const cue = {
  cueId: "00000000-0000-4000-8000-0000000000c1",
  start: 0,
  end: 1.5,
  text: "hello",
};

test("toRecordingView maps thumbnailUrl (null or string)", () => {
  const withThumb = toRecordingView(
    artifactRow,
    baseRecordingRow,
    "https://blob/vid.webm",
    "https://blob/vid.webm.thumb.jpg",
  );
  assert.equal(withThumb.thumbnailUrl, "https://blob/vid.webm.thumb.jpg");
  assert.equal(withThumb.url, "https://blob/vid.webm");
  assert.equal(withThumb.transcriptionId, null);
  assert.deepEqual(withThumb.transcription, { status: "none", segments: [] });
  assert.deepEqual(withThumb.reactions, []);

  const without = toRecordingView(artifactRow, baseRecordingRow, "https://blob/vid.webm", null);
  assert.equal(without.thumbnailUrl, null);

  const withReactions = toRecordingView(
    artifactRow,
    baseRecordingRow,
    "https://blob/vid.webm",
    null,
    [{ emoji: "👍", count: 2, reactedByMe: true }],
  );
  assert.deepEqual(withReactions.reactions, [{ emoji: "👍", count: 2, reactedByMe: true }]);
});

test("toTranscriptionSegments keeps valid cues and drops malformed", () => {
  assert.deepEqual(toTranscriptionSegments(null), []);
  assert.deepEqual(
    toTranscriptionSegments([
      cue,
      { start: -1, end: 2, text: "bad" },
      { cueId: "00000000-0000-4000-8000-0000000000c2", start: 2, end: 3, text: "world" },
      { start: 4, end: 5 },
    ]),
    [
      cue,
      { cueId: "00000000-0000-4000-8000-0000000000c2", start: 2, end: 3, text: "world" },
    ],
  );
});

test("toRecordingTranscription maps status and segments", () => {
  assert.deepEqual(toRecordingTranscription("ready", [cue]), {
    status: "ready",
    segments: [cue],
  });
  assert.deepEqual(toRecordingTranscription("pending", []), {
    status: "pending",
    segments: [],
  });
});

test("toRecordingView embeds ready transcription segments from entity row", () => {
  const transcriptionId = "00000000-0000-4000-8000-0000000000t1" as TranscriptionId;
  const recordingRow = { ...baseRecordingRow, transcriptionId, thumbnailStorageKey: null };
  const transcriptionRow: TranscriptionRow = {
    id: transcriptionId,
    status: "ready",
    source: "whisper",
    segments: [{ cueId: "00000000-0000-4000-8000-0000000000c3", start: 1, end: 2.5, text: "cue" }],
    createdAt: new Date("2026-01-01T00:00:00.000Z"),
    updatedAt: new Date("2026-01-01T00:00:00.000Z"),
  };

  const view = toRecordingView(
    artifactRow,
    recordingRow,
    "https://blob/vid.webm",
    null,
    [],
    transcriptionRow,
  );
  assert.equal(view.transcriptionId, transcriptionId);
  assert.deepEqual(view.transcription, {
    status: "ready",
    segments: [{ cueId: "00000000-0000-4000-8000-0000000000c3", start: 1, end: 2.5, text: "cue" }],
  });
});

test("toPublicRecordingTranscription exposes cues only when ready", () => {
  const cues = [{ cueId: "00000000-0000-4000-8000-0000000000c4", start: 0, end: 1, text: "secret" }];
  assert.deepEqual(toPublicRecordingTranscription("pending", cues), {
    status: "pending",
    segments: [],
  });
  assert.deepEqual(toPublicRecordingTranscription("failed", cues), {
    status: "failed",
    segments: [],
  });
  assert.deepEqual(toPublicRecordingTranscription("none", cues), {
    status: "none",
    segments: [],
  });
  assert.deepEqual(toPublicRecordingTranscription("ready", cues), {
    status: "ready",
    segments: cues,
  });
});
