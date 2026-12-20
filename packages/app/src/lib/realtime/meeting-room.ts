import type { ArtifactId } from "@denser/contracts";
import { MEETING_ROOM_SUBSCRIBE_EVENT, MEETING_ROOM_UNSUBSCRIBE_EVENT } from "@denser/contracts";
import type { DenserSocket } from "@denser/api-client";

const subscribers = new Map<ArtifactId, number>();
const subscribedSocketIds = new Map<ArtifactId, string>();

export function joinMeetingRoom(socket: DenserSocket, meetingRoomId: ArtifactId): void {
  const count = subscribers.get(meetingRoomId) ?? 0;
  subscribers.set(meetingRoomId, count + 1);
  if (count === 0) {
    socket.emit(MEETING_ROOM_SUBSCRIBE_EVENT, { meetingRoomId });
    // `socket.id` is undefined until the socket connects; the emit above is
    // buffered, and the reconnect path records the id once it exists.
    if (socket.id !== undefined) {
      subscribedSocketIds.set(meetingRoomId, socket.id);
    }
  }
}

export function leaveMeetingRoom(socket: DenserSocket, meetingRoomId: ArtifactId): void {
  const count = subscribers.get(meetingRoomId) ?? 0;
  if (count <= 1) {
    subscribers.delete(meetingRoomId);
    subscribedSocketIds.delete(meetingRoomId);
    socket.emit(MEETING_ROOM_UNSUBSCRIBE_EVENT, { meetingRoomId });
    return;
  }
  subscribers.set(meetingRoomId, count - 1);
}

/**
 * Re-subscribe after a socket reconnect. Server rooms are per-connection, so a
 * reconnected socket is in no rooms until it subscribes again; the socket
 * object (and its listeners) survive the reconnect, the membership does not.
 * Returns true when anything was re-subscribed.
 */
export function resubscribeMeetingRooms(socket: DenserSocket): boolean {
  const socketId = socket.id;
  if (socketId === undefined) return false;
  let resubscribed = false;
  for (const meetingRoomId of subscribers.keys()) {
    if (subscribedSocketIds.get(meetingRoomId) === socketId) continue;
    socket.emit(MEETING_ROOM_SUBSCRIBE_EVENT, { meetingRoomId });
    subscribedSocketIds.set(meetingRoomId, socketId);
    resubscribed = true;
  }
  return resubscribed;
}
