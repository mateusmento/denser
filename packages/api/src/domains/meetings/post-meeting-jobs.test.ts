import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveMeetingCaptureToggles } from "./post-meeting-jobs.js";
import type { MeetingRoomRow, MeetingRow } from "./repository.js";

test("meeting overrides win over room defaults with implications", () => {
  const room = {
    recordSession: false,
    transcribe: false,
    generateNotes: false,
  } as MeetingRoomRow;
  const meeting = {
    recordSession: null,
    transcribe: null,
    generateNotes: true,
  } as MeetingRow;
  assert.deepEqual(resolveMeetingCaptureToggles(room, meeting), {
    recordSession: false,
    transcribe: true,
    generateNotes: true,
  });
});
