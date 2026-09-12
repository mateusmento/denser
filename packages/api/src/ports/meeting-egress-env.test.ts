import assert from "node:assert/strict";
import { test } from "node:test";
import { createMeetingEgressFromEnv, stubMeetingEgress } from "./meeting-egress-env.js";

test("createMeetingEgressFromEnv stubs without LIVEKIT_EGRESS", () => {
  const egress = createMeetingEgressFromEnv({
    LIVEKIT_URL: "ws://localhost:7880",
    LIVEKIT_API_KEY: "k",
    LIVEKIT_API_SECRET: "s",
  });
  assert.equal(egress, stubMeetingEgress);
});

test("createMeetingEgressFromEnv stubs when egress on but S3 missing", () => {
  const egress = createMeetingEgressFromEnv({
    LIVEKIT_URL: "ws://localhost:7880",
    LIVEKIT_API_KEY: "k",
    LIVEKIT_API_SECRET: "s",
    LIVEKIT_EGRESS: "1",
  });
  assert.equal(egress, stubMeetingEgress);
});
