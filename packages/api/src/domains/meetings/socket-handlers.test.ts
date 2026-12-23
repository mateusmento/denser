import assert from "node:assert/strict";
import { test } from "node:test";
import type { ArtifactId, MeetingAttendeeView, MeetingView, UserId } from "@denser/contracts";
import {
  MEETING_ATTENDEE_UPDATED_EVENT,
  MEETING_ROOM_SUBSCRIBE_EVENT,
  MEETING_ROOM_UNSUBSCRIBE_EVENT,
  MEETING_UPDATED_EVENT,
} from "@denser/contracts";
import type { DenserServer } from "../../realtime/attach.js";
import { bindRealtimeServer, emitMeetingAttendeeUpdated, emitMeetingUpdated } from "../../realtime/emit.js";
import { registerMeetingRoomHandlers } from "./socket-handlers.js";

type CapturedHandler = (body: unknown) => Promise<void> | void;

function createFakeSocket(userId: UserId) {
  const handlers = new Map<string, CapturedHandler>();
  const joined: string[] = [];
  const left: string[] = [];
  const socket = {
    data: { userId },
    on: (event: string, handler: CapturedHandler) => {
      handlers.set(event, handler);
    },
    join: async (room: string) => {
      joined.push(room);
    },
    leave: async (room: string) => {
      left.push(room);
    },
  };
  return { socket: socket as unknown as import("../../realtime/attach.js").DenserSocket, handlers, joined, left };
}

const roomId = "room-1" as ArtifactId;
const userId = "user-1" as UserId;

test("subscribe joins the meeting room when the user can access it", async () => {
  const fake = createFakeSocket(userId);
  registerMeetingRoomHandlers(fake.socket, {
    canAccessMeetingRoom: async () => true,
  });
  await fake.handlers.get(MEETING_ROOM_SUBSCRIBE_EVENT)?.({ meetingRoomId: roomId });
  assert.deepEqual(fake.joined, ["meeting-room:room-1"]);
});

test("subscribe is ignored without room access", async () => {
  const fake = createFakeSocket(userId);
  registerMeetingRoomHandlers(fake.socket, {
    canAccessMeetingRoom: async () => false,
  });
  await fake.handlers.get(MEETING_ROOM_SUBSCRIBE_EVENT)?.({ meetingRoomId: roomId });
  assert.deepEqual(fake.joined, []);
});

test("subscribe is ignored for an invalid payload", async () => {
  const fake = createFakeSocket(userId);
  registerMeetingRoomHandlers(fake.socket, {
    canAccessMeetingRoom: async () => true,
  });
  await fake.handlers.get(MEETING_ROOM_SUBSCRIBE_EVENT)?.({ meetingRoomId: 42 });
  assert.deepEqual(fake.joined, []);
});

test("unsubscribe leaves the meeting room", async () => {
  const fake = createFakeSocket(userId);
  registerMeetingRoomHandlers(fake.socket, {
    canAccessMeetingRoom: async () => true,
  });
  await fake.handlers.get(MEETING_ROOM_UNSUBSCRIBE_EVENT)?.({ meetingRoomId: roomId });
  assert.deepEqual(fake.left, ["meeting-room:room-1"]);
});

test("meeting emits reach the room subscribers and no-op when unattached", () => {
  const meeting = { id: "meeting-1", status: "live" } as MeetingView;
  const attendee = { id: "att-1", admitState: "waiting" } as MeetingAttendeeView;
  // No server bound yet: both emits are silent no-ops, not throws.
  emitMeetingUpdated(roomId, meeting);
  emitMeetingAttendeeUpdated(roomId, attendee);

  const calls: { room: string; event: string; payload: unknown }[] = [];
  const fakeIo = {
    to: (room: string) => ({
      emit: (event: string, payload: unknown) => {
        calls.push({ room, event, payload });
      },
    }),
  };
  bindRealtimeServer(fakeIo as unknown as DenserServer);

  emitMeetingUpdated(roomId, meeting);
  assert.deepEqual(calls, [
    { room: "meeting-room:room-1", event: MEETING_UPDATED_EVENT, payload: meeting },
  ]);

  emitMeetingAttendeeUpdated(roomId, attendee);
  assert.deepEqual(calls[1], {
    room: "meeting-room:room-1",
    event: MEETING_ATTENDEE_UPDATED_EVENT,
    payload: attendee,
  });
});
