import assert from "node:assert/strict";
import { test } from "node:test";
import type { ArtifactId, ArtifactLocationId, SpaceId, UserId } from "@denser/contracts";
import { toRecordingView } from "./mapper.js";

test("toRecordingView maps thumbnailUrl (null or string)", () => {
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
  const recordingRow = {
    artifactId: "a1" as ArtifactId,
    storageKey: "s1/vid.webm",
    thumbnailStorageKey: "s1/vid.webm.thumb.jpg",
    mimeType: "video/webm",
    originalFilename: "vid.webm",
    byteSize: 100,
    recordedAt: new Date("2026-01-01T00:00:00.000Z"),
    recordedBy: "u1" as UserId,
  };

  const withThumb = toRecordingView(
    artifactRow,
    recordingRow,
    "https://blob/vid.webm",
    "https://blob/vid.webm.thumb.jpg",
  );
  assert.equal(withThumb.thumbnailUrl, "https://blob/vid.webm.thumb.jpg");
  assert.equal(withThumb.url, "https://blob/vid.webm");
  assert.deepEqual(withThumb.reactions, []);

  const without = toRecordingView(artifactRow, recordingRow, "https://blob/vid.webm", null);
  assert.equal(without.thumbnailUrl, null);

  const withReactions = toRecordingView(
    artifactRow,
    recordingRow,
    "https://blob/vid.webm",
    null,
    [{ emoji: "👍", count: 2, reactedByMe: true }],
  );
  assert.deepEqual(withReactions.reactions, [{ emoji: "👍", count: 2, reactedByMe: true }]);
});
