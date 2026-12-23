import type { ArtifactId, UserId } from "@denser/contracts";
import {
  MEETING_ROOM_SUBSCRIBE_EVENT,
  MEETING_ROOM_UNSUBSCRIBE_EVENT,
  MeetingRoomSubscribeInput,
} from "@denser/contracts";
import type { DenserSocket } from "../../realtime/attach.js";
import { meetingRoom } from "../../realtime/rooms.js";

export type MeetingRoomAccess = (
  userId: UserId,
  meetingRoomId: ArtifactId,
) => Promise<boolean>;

export type MeetingRoomHandlerDeps = {
  canAccessMeetingRoom: MeetingRoomAccess;
};

type MeetingRoomSocketData = DenserSocket["data"] & {
  subscribedMeetingRooms?: Set<ArtifactId>;
};

function asMeetingRoomSocket(socket: DenserSocket): DenserSocket & { data: MeetingRoomSocketData } {
  return socket as DenserSocket & { data: MeetingRoomSocketData };
}

/** Join/leave the live-update room for a meeting room. Mirrors the conversation subscribe handlers. */
export function registerMeetingRoomHandlers(
  socket: DenserSocket,
  deps: MeetingRoomHandlerDeps,
): void {
  const meetingSocket = asMeetingRoomSocket(socket);

  meetingSocket.on(MEETING_ROOM_SUBSCRIBE_EVENT, async (body) => {
    const parsed = MeetingRoomSubscribeInput.safeParse(body);
    if (!parsed.success) return;
    const userId = meetingSocket.data.userId as UserId;
    const { meetingRoomId } = parsed.data;
    if (!(await deps.canAccessMeetingRoom(userId, meetingRoomId))) return;

    await meetingSocket.join(meetingRoom(meetingRoomId));
    const next = meetingSocket.data.subscribedMeetingRooms ?? new Set<ArtifactId>();
    next.add(meetingRoomId);
    meetingSocket.data.subscribedMeetingRooms = next;
  });

  meetingSocket.on(MEETING_ROOM_UNSUBSCRIBE_EVENT, async (body) => {
    const parsed = MeetingRoomSubscribeInput.safeParse(body);
    if (!parsed.success) return;
    const { meetingRoomId } = parsed.data;
    await meetingSocket.leave(meetingRoom(meetingRoomId));
    meetingSocket.data.subscribedMeetingRooms?.delete(meetingRoomId);
  });
}
