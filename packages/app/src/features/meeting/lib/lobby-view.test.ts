import assert from "node:assert/strict";
import { test } from "node:test";
import type { MeetingAttendeeView } from "@denser/contracts";
import { mapLobbyAttendees, resolveLobbyPhase } from "./lobby-view.js";

const attendee = (
  partial: Partial<MeetingAttendeeView> & Pick<MeetingAttendeeView, "id" | "userId">,
): MeetingAttendeeView => ({
  meetingId: "meeting-1" as MeetingAttendeeView["meetingId"],
  name: "Guest",
  joinedAt: null,
  leftAt: null,
  admitted: false,
  admitState: "waiting",
  media: { cameraOn: true, micOn: true, isScreenSharing: false },
  ...partial,
});

test("knock join moves a guest to waiting_admit", () => {
  const phase = resolveLobbyPhase({
    isHost: false,
    live: true,
    joinPolicy: "knock",
    waitingToJoin: true,
    myAttendee: attendee({ id: "att-1" as MeetingAttendeeView["id"], userId: "user-1" as MeetingAttendeeView["userId"] }),
  });
  assert.equal(phase, "waiting_admit");
});

test("admitted guest is no longer waiting and can join", () => {
  const phase = resolveLobbyPhase({
    isHost: false,
    live: true,
    joinPolicy: "knock",
    waitingToJoin: true,
    myAttendee: attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      admitted: true,
      admitState: "admitted",
      joinedAt: "2026-12-19T18:00:00.000Z",
    }),
  });
  assert.equal(phase, "live_knock");
});

test("rejected guest leaves the waiting state", () => {
  const phase = resolveLobbyPhase({
    isHost: false,
    live: true,
    joinPolicy: "knock",
    waitingToJoin: true,
    myAttendee: attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      admitState: "rejected",
    }),
  });
  assert.equal(phase, "live_knock");
});

test("open join is unchanged: live open room, no waiting", () => {
  const phase = resolveLobbyPhase({
    isHost: false,
    live: true,
    joinPolicy: "open",
    waitingToJoin: false,
    myAttendee: attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      admitted: true,
      admitState: "joined",
      joinedAt: "2026-12-19T18:00:00.000Z",
    }),
  });
  assert.equal(phase, "live_open");
});

test("host in a live knock room is not waiting", () => {
  const phase = resolveLobbyPhase({
    isHost: true,
    live: true,
    joinPolicy: "knock",
    waitingToJoin: false,
    myAttendee: null,
  });
  assert.equal(phase, "live_open");
});

test("admit removes an attendee from the waiting list", () => {
  const waiting = mapLobbyAttendees([
    attendee({ id: "att-1" as MeetingAttendeeView["id"], userId: "user-1" as MeetingAttendeeView["userId"], name: "Ana" }),
  ]);
  assert.equal(waiting.length, 1);
  assert.equal(waiting[0]?.admitted, false);
  assert.equal(waiting[0]?.name, "Ana");

  const admitted = mapLobbyAttendees([
    attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      name: "Ana",
      admitted: true,
      admitState: "admitted",
      joinedAt: "2026-12-19T18:00:00.000Z",
    }),
  ]);
  assert.equal(admitted.length, 1);
  assert.equal(admitted[0]?.admitted, true);
});

test("attendees who left are dropped and a missing name falls back", () => {
  const mapped = mapLobbyAttendees([
    attendee({
      id: "att-1" as MeetingAttendeeView["id"],
      userId: "user-1" as MeetingAttendeeView["userId"],
      name: null,
    }),
    attendee({
      id: "att-2" as MeetingAttendeeView["id"],
      userId: "user-2" as MeetingAttendeeView["userId"],
      leftAt: "2026-12-19T18:05:00.000Z",
    }),
  ]);
  assert.equal(mapped.length, 1);
  assert.equal(mapped[0]?.name, "Participant");
});
