import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { SpaceId } from "@denser/contracts";
import { resolveRefileTargetSpaceId } from "./refile-target.js";

const s1 = "s1" as SpaceId;
const hostSpace = "host-space" as SpaceId;

describe("resolveRefileTargetSpaceId", () => {
  it("prefers explicit space", () => {
    assert.deepEqual(
      resolveRefileTargetSpaceId({
        explicitSpaceId: s1,
        currentLocationKind: "artifact",
        hostSpaceId: hostSpace,
      }),
      { ok: true, spaceId: s1 },
    );
  });

  it("allows explicit home (null)", () => {
    assert.deepEqual(
      resolveRefileTargetSpaceId({
        explicitSpaceId: null,
        currentLocationKind: "artifact",
        hostSpaceId: hostSpace,
      }),
      { ok: true, spaceId: null },
    );
  });

  it("defaults to host space when artifact-hosted", () => {
    assert.deepEqual(
      resolveRefileTargetSpaceId({
        explicitSpaceId: undefined,
        currentLocationKind: "artifact",
        hostSpaceId: hostSpace,
      }),
      { ok: true, spaceId: hostSpace },
    );
  });

  it("defaults to home when host is home-filed", () => {
    assert.deepEqual(
      resolveRefileTargetSpaceId({
        explicitSpaceId: undefined,
        currentLocationKind: "artifact",
        hostSpaceId: null,
      }),
      { ok: true, spaceId: null },
    );
  });

  it("rejects default when not artifact-hosted", () => {
    assert.deepEqual(
      resolveRefileTargetSpaceId({
        explicitSpaceId: undefined,
        currentLocationKind: "space",
        hostSpaceId: undefined,
      }),
      { ok: false, reason: "invalid_location" },
    );
  });
});
