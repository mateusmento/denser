import assert from "node:assert/strict";
import { test } from "node:test";
import { decideHardDeleteRecording } from "./teardown.js";

test("decideHardDeleteRecording: creator always", () => {
  assert.equal(
    decideHardDeleteRecording({
      isCreator: true,
      locationKind: "space",
      spaceVisibility: "public",
      canManageSpace: false,
    }),
    true,
  );
});

test("decideHardDeleteRecording: manager only on private space-filed", () => {
  assert.equal(
    decideHardDeleteRecording({
      isCreator: false,
      locationKind: "space",
      spaceVisibility: "private",
      canManageSpace: true,
    }),
    true,
  );
  assert.equal(
    decideHardDeleteRecording({
      isCreator: false,
      locationKind: "space",
      spaceVisibility: "public",
      canManageSpace: true,
    }),
    false,
  );
  assert.equal(
    decideHardDeleteRecording({
      isCreator: false,
      locationKind: "artifact",
      spaceVisibility: null,
      canManageSpace: true,
    }),
    false,
  );
});
