import assert from "node:assert/strict";
import { test } from "node:test";
import { allowTranscriptionAction } from "./transcription-authz.js";

test("opener may view and enqueue transcription", () => {
  assert.equal(
    allowTranscriptionAction({
      action: "view_private",
      isAuthenticated: true,
      canOpenRecording: true,
    }),
    true,
  );
  assert.equal(
    allowTranscriptionAction({
      action: "enqueue",
      isAuthenticated: true,
      canOpenRecording: true,
    }),
    true,
  );
});

test("non-opener cannot view or enqueue via private API", () => {
  assert.equal(
    allowTranscriptionAction({
      action: "view_private",
      isAuthenticated: true,
      canOpenRecording: false,
    }),
    false,
  );
  assert.equal(
    allowTranscriptionAction({
      action: "enqueue",
      isAuthenticated: true,
      canOpenRecording: false,
    }),
    false,
  );
});

test("anonymous cannot enqueue even when the share link opens the recording", () => {
  assert.equal(
    allowTranscriptionAction({
      action: "enqueue",
      isAuthenticated: false,
      canOpenRecording: true,
    }),
    false,
  );
});

test("anonymous public may view segments only when ready", () => {
  assert.equal(
    allowTranscriptionAction({
      action: "view_public_segments",
      isAuthenticated: false,
      canOpenRecording: true,
      transcriptionStatus: "ready",
    }),
    true,
  );
  assert.equal(
    allowTranscriptionAction({
      action: "view_public_segments",
      isAuthenticated: false,
      canOpenRecording: true,
      transcriptionStatus: "pending",
    }),
    false,
  );
  assert.equal(
    allowTranscriptionAction({
      action: "view_public_segments",
      isAuthenticated: false,
      canOpenRecording: true,
      transcriptionStatus: "none",
    }),
    false,
  );
});
