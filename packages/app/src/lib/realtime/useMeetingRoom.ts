import type { ArtifactId, MeetingAttendeeView, MeetingView } from "@denser/contracts";
import { MEETING_ATTENDEE_UPDATED_EVENT, MEETING_UPDATED_EVENT } from "@denser/contracts";
import { onUnmounted, onMounted, watch } from "vue";
import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";
import { joinMeetingRoom, leaveMeetingRoom, resubscribeMeetingRooms } from "./meeting-room";
import { useRealtimeSocket } from "./useRealtimeSocket";

export type MeetingRoomEventHandlers = {
  onMeetingUpdated?: (meeting: MeetingView) => void;
  onAttendeeUpdated?: (attendee: MeetingAttendeeView) => void;
  /** Fired once after a reconnect re-subscribed, so missed events can be recovered by a refetch. */
  onReconnect?: () => void;
};

/**
 * Subscribe to live meeting-room state and listen for meeting/attendee events.
 * Mirrors `useConversationRoom`, plus reconnect recovery: the conversation
 * feature never re-subscribes after a socket reconnect, so this one does.
 */
export function useMeetingRoom(
  meetingRoomId: ReadonlyRefOrGetter<ArtifactId | undefined>,
  handlers: MeetingRoomEventHandlers = {},
) {
  const id = toReadonlyRef(meetingRoomId);
  const { ensureSocket } = useRealtimeSocket();
  let cancelled = false;

  async function join(room: ArtifactId) {
    const socket = await ensureSocket();
    if (cancelled) return;
    joinMeetingRoom(socket, room);
  }

  function leave(room: ArtifactId) {
    const socket = useRealtimeSocket().socket.value;
    if (!socket) return;
    leaveMeetingRoom(socket, room);
  }

  function onConnect() {
    const socket = useRealtimeSocket().socket.value;
    if (!socket) return;
    if (resubscribeMeetingRooms(socket)) handlers.onReconnect?.();
  }

  function ingestMeeting(meeting: MeetingView) {
    handlers.onMeetingUpdated?.(meeting);
  }

  function ingestAttendee(attendee: MeetingAttendeeView) {
    handlers.onAttendeeUpdated?.(attendee);
  }

  onMounted(() => {
    if (id.value) void join(id.value);
  });

  watch(id, (next, previous) => {
    if (previous) leave(previous);
    if (next) void join(next);
  });

  onUnmounted(() => {
    cancelled = true;
    const socket = useRealtimeSocket().socket.value;
    if (socket) {
      socket.off("connect", onConnect);
      socket.off(MEETING_UPDATED_EVENT, ingestMeeting);
      socket.off(MEETING_ATTENDEE_UPDATED_EVENT, ingestAttendee);
    }
    if (id.value) leave(id.value);
  });

  void ensureSocket().then((socket) => {
    if (cancelled) return;
    socket.on("connect", onConnect);
    socket.on(MEETING_UPDATED_EVENT, ingestMeeting);
    socket.on(MEETING_ATTENDEE_UPDATED_EVENT, ingestAttendee);
  });
}
