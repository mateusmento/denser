import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { formatMediaTime } from "./format-media-time.js";

describe("formatMediaTime", () => {
  it("formats under an hour", () => {
    assert.equal(formatMediaTime(0), "0:00");
    assert.equal(formatMediaTime(65), "1:05");
    assert.equal(formatMediaTime(599), "9:59");
  });

  it("formats hours", () => {
    assert.equal(formatMediaTime(3600), "1:00:00");
    assert.equal(formatMediaTime(3661), "1:01:01");
  });

  it("guards invalid values", () => {
    assert.equal(formatMediaTime(Number.NaN), "0:00");
    assert.equal(formatMediaTime(-3), "0:00");
  });
});
