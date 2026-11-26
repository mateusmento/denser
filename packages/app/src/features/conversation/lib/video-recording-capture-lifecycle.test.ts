import assert from "node:assert/strict";
import { test } from "node:test";
import {
  shouldAutoCloseDialogOnIdle,
  shouldTeardownOnDialogClose,
} from "./video-recording-capture-lifecycle.js";

test("idle after stop does not auto-close while saving (upload/create in flight)", () => {
  assert.equal(
    shouldAutoCloseDialogOnIdle({
      phase: "idle",
      previousPhase: "finalizing",
      open: true,
      saving: true,
    }),
    false,
  );
});

test("idle after cancel auto-closes when not saving", () => {
  assert.equal(
    shouldAutoCloseDialogOnIdle({
      phase: "idle",
      previousPhase: "setup",
      open: true,
      saving: false,
    }),
    true,
  );
});

test("dialog dismiss while saving does not tear down host", () => {
  assert.equal(
    shouldTeardownOnDialogClose({ phase: "idle", saving: true }),
    false,
  );
});

test("dialog dismiss after idle cancel tears down host", () => {
  assert.equal(
    shouldTeardownOnDialogClose({ phase: "idle", saving: false }),
    true,
  );
});

test("dialog minimize during recording does not tear down", () => {
  assert.equal(
    shouldTeardownOnDialogClose({ phase: "recording", saving: false }),
    false,
  );
});
