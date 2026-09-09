import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createPublicShareToken, isArtifactPublishableLocation } from "./token.js";

describe("createPublicShareToken", () => {
  it("returns an opaque token of sufficient length", () => {
    const token = createPublicShareToken();
    assert.ok(token.length >= 20);
    assert.notEqual(token, createPublicShareToken());
  });
});

describe("isArtifactPublishableLocation", () => {
  it("allows space-filed and home roots", () => {
    assert.equal(isArtifactPublishableLocation({ locationKind: "space" }), true);
    assert.equal(isArtifactPublishableLocation({ locationKind: null }), true);
  });

  it("rejects artifact-hosted rows", () => {
    assert.equal(isArtifactPublishableLocation({ locationKind: "artifact" }), false);
  });
});
