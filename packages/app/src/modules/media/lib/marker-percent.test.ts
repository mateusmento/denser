import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { markerPercentOfDuration } from "./marker-percent.js";

describe("markerPercentOfDuration", () => {
  it("maps offset into scrubber percent", () => {
    assert.equal(markerPercentOfDuration(30_000, 60), 50);
    assert.equal(markerPercentOfDuration(0, 60), 0);
  });

  it("clamps past the end of the media", () => {
    assert.equal(markerPercentOfDuration(90_000, 60), 100);
  });

  it("returns null for invalid inputs", () => {
    assert.equal(markerPercentOfDuration(1_000, 0), null);
    assert.equal(markerPercentOfDuration(-1, 60), null);
    assert.equal(markerPercentOfDuration(Number.NaN, 60), null);
  });
});
