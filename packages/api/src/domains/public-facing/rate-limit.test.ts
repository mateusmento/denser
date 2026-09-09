import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { createSlidingWindowRateLimiter } from "./rate-limit.js";

describe("createSlidingWindowRateLimiter", () => {
  it("allows up to max hits in the window", () => {
    const limiter = createSlidingWindowRateLimiter({ windowMs: 1000, max: 2 });
    assert.equal(limiter.allow("a", 0), true);
    assert.equal(limiter.allow("a", 1), true);
    assert.equal(limiter.allow("a", 2), false);
  });

  it("resets after the window", () => {
    const limiter = createSlidingWindowRateLimiter({ windowMs: 1000, max: 1 });
    assert.equal(limiter.allow("a", 0), true);
    assert.equal(limiter.allow("a", 999), false);
    assert.equal(limiter.allow("a", 1000), true);
  });

  it("isolates keys", () => {
    const limiter = createSlidingWindowRateLimiter({ windowMs: 1000, max: 1 });
    assert.equal(limiter.allow("a", 0), true);
    assert.equal(limiter.allow("b", 0), true);
  });
});
