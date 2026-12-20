import type {
  ArtifactId,
  MeetingAttendeeView,
  MeetingView,
  MessageDto,
  ReactionUpdatedEvent,
} from "@denser/contracts";
import {
  MEETING_ATTENDEE_UPDATED_EVENT,
  MEETING_UPDATED_EVENT,
  MESSAGE_CREATED_EVENT,
  MESSAGE_DELETED_EVENT,
  MESSAGE_UPDATED_EVENT,
  REACTION_UPDATED_EVENT,
} from "@denser/contracts";
import type { DenserServer } from "./attach.js";
import { conversationRoom, meetingRoom } from "./rooms.js";

let server: DenserServer | null = null;

export function bindRealtimeServer(io: DenserServer): void {
  server = io;
}

/** Emit a message event to the room for a conversation. No-ops when realtime is not attached. */
export function emitConversationEvent(
  conversationId: ArtifactId,
  event: "created" | "updated" | "deleted",
  payload: MessageDto,
): void {
  if (!server) return;
  const room = conversationRoom(conversationId);
  switch (event) {
    case "created":
      server.to(room).emit(MESSAGE_CREATED_EVENT, payload);
      break;
    case "updated":
      server.to(room).emit(MESSAGE_UPDATED_EVENT, payload);
      break;
    case "deleted":
      server.to(room).emit(MESSAGE_DELETED_EVENT, payload);
      break;
  }
}

/**
 * Emit a meeting change to everyone watching the room. No-ops when realtime is not attached.
 * The payload is the full view, so clients can update their cache with no refetch.
 */
export function emitMeetingUpdated(meetingRoomId: ArtifactId, meeting: MeetingView): void {
  if (!server) return;
  server.to(meetingRoom(meetingRoomId)).emit(MEETING_UPDATED_EVENT, meeting);
}

/** Emit an attendee change (knock, admit, reject, leave) to everyone watching the room. */
export function emitMeetingAttendeeUpdated(
  meetingRoomId: ArtifactId,
  attendee: MeetingAttendeeView,
): void {
  if (!server) return;
  server.to(meetingRoom(meetingRoomId)).emit(MEETING_ATTENDEE_UPDATED_EVENT, attendee);
}

export function emitReactionUpdated(payload: ReactionUpdatedEvent): void {
  if (!server) return;
  server.to(conversationRoom(payload.conversationId)).emit(REACTION_UPDATED_EVENT, payload);
}

export { conversationRoom, meetingRoom, userRoom, workspacePresenceRoom } from "./rooms.js";
