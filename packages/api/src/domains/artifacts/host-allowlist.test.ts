import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ARTIFACT_LOCATION_HOST_KINDS,
  assertAllowedArtifactLocationHostKind,
  isAllowedArtifactLocationHostKind,
} from "./host-allowlist.js";

describe("artifact location host allowlist", () => {
  it("allows conversation, document, recording, and meeting_room", () => {
    assert.deepEqual([...ARTIFACT_LOCATION_HOST_KINDS], [
      "conversation",
      "document",
      "recording",
      "meeting_room",
    ]);
    for (const kind of ARTIFACT_LOCATION_HOST_KINDS) {
      assert.equal(isAllowedArtifactLocationHostKind(kind), true);
      assert.deepEqual(assertAllowedArtifactLocationHostKind(kind), { ok: true });
    }
  });

  it("rejects other kinds", () => {
    assert.equal(isAllowedArtifactLocationHostKind("workflow"), false);
    assert.deepEqual(assertAllowedArtifactLocationHostKind("space"), {
      ok: false,
      reason: "invalid_location",
    });
  });
});
