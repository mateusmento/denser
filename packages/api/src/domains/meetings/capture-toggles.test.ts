import assert from "node:assert/strict";
import { test } from "node:test";
import { applyCaptureToggleImplications } from "./capture-toggles.js";

const base = { recordSession: false, transcribe: false, generateNotes: false };

test("generateNotes implies transcribe", () => {
  assert.deepEqual(applyCaptureToggleImplications(base, { generateNotes: true }), {
    recordSession: false,
    transcribe: true,
    generateNotes: true,
  });
});

test("disabling transcribe clears generateNotes", () => {
  assert.deepEqual(
    applyCaptureToggleImplications(
      { recordSession: true, transcribe: true, generateNotes: true },
      { transcribe: false },
    ),
    { recordSession: true, transcribe: false, generateNotes: false },
  );
});

test("recordSession is independent", () => {
  assert.deepEqual(applyCaptureToggleImplications(base, { recordSession: true }), {
    recordSession: true,
    transcribe: false,
    generateNotes: false,
  });
});
