import assert from "node:assert/strict";
import { test } from "node:test";
import { projectInCallLayout } from "./incall-layout.js";
import type { MeetingInCallTileView } from "../incall-types.js";

const tile = (
  partial: Partial<MeetingInCallTileView> & Pick<MeetingInCallTileView, "id" | "name">,
): MeetingInCallTileView => ({
  isLocal: false,
  cameraOn: true,
  micOn: true,
  screenSharing: false,
  speaking: false,
  pinned: false,
  ...partial,
});

test("grid layout lists all tiles", () => {
  const layout = projectInCallLayout(
    [tile({ id: "a", name: "A" }), tile({ id: "b", name: "B" })],
    "grid",
  );
  assert.equal(layout.featured, null);
  assert.equal(layout.grid.length, 2);
});

test("speaker layout prefers pin then speaking then screen share", () => {
  const pinned = projectInCallLayout(
    [
      tile({ id: "a", name: "A", speaking: true }),
      tile({ id: "b", name: "B", pinned: true }),
    ],
    "speaker",
  );
  assert.equal(pinned.featured?.id, "b");

  const speaking = projectInCallLayout(
    [
      tile({ id: "a", name: "A" }),
      tile({ id: "b", name: "B", speaking: true }),
    ],
    "speaker",
  );
  assert.equal(speaking.featured?.id, "b");

  const share = projectInCallLayout(
    [
      tile({ id: "a", name: "A" }),
      tile({ id: "b", name: "B", screenSharing: true }),
    ],
    "speaker",
  );
  assert.equal(share.featured?.id, "b");
});
