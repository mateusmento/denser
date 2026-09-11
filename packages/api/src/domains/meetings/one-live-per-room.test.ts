import assert from "node:assert/strict";
import { test } from "node:test";
import type { MeetingStatus } from "@denser/contracts";

/**
 * Documents the DB invariant encoded by `meeting_one_live_per_room_idx`:
 * at most one Meeting with status=live per meeting room.
 */
function wouldViolateOneLivePerRoom(
  existingStatuses: readonly MeetingStatus[],
  nextStatus: MeetingStatus,
): boolean {
  if (nextStatus !== "live") return false;
  return existingStatuses.some((status) => status === "live");
}

test("≤1 live Meeting per room: second live is a violation", () => {
  assert.equal(wouldViolateOneLivePerRoom(["ended", "live"], "live"), true);
  assert.equal(wouldViolateOneLivePerRoom(["ended", "cancelled"], "live"), false);
  assert.equal(wouldViolateOneLivePerRoom(["live"], "ended"), false);
  assert.equal(wouldViolateOneLivePerRoom([], "scheduled"), false);
});
