import assert from "node:assert/strict";
import test from "node:test";
import type { ArtifactId, SpaceId } from "@denser/contracts";
import { recordingLocationOnHostArtifact } from "./meeting-egress-recording-location.js";

const roomId = "55dfc3fe-1f9a-41b8-b7ed-5470319aa105" as ArtifactId;
const spaceId = "00000000-0000-4000-8000-000000000010" as SpaceId;

test("recording under meeting room keeps space_id null (location invariant)", () => {
  const location = recordingLocationOnHostArtifact({
    id: roomId,
    title: "Standup",
    spaceId,
    rootSpaceId: spaceId,
  });

  assert.deepEqual(location, {
    title: "Standup recording",
    spaceId: null,
    rootSpaceId: spaceId,
    locationKind: "artifact",
    locationId: roomId,
  });
});

test("falls back to host spaceId for root when rootSpaceId is null", () => {
  const location = recordingLocationOnHostArtifact({
    id: roomId,
    title: "  ",
    spaceId,
    rootSpaceId: null,
  });

  assert.equal(location.title, "Meeting recording");
  assert.equal(location.spaceId, null);
  assert.equal(location.rootSpaceId, spaceId);
});
