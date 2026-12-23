import type {
  ArtifactId,
  MeetingAttendeeView,
  MeetingId,
  MeetingRoomView,
  MeetingView,
  UserId,
} from "@denser/contracts";
import { computed, type ComputedRef } from "vue";
import { useQuery, useQueryClient } from "@tanstack/vue-query";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { useMeetingRoom } from "@/lib/realtime/useMeetingRoom";
import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";
import {
  applyMeetingAttendeeUpdated,
  applyMeetingUpdated,
  didMeetingEnd,
} from "../lib/lobby-view.js";

export type MeetingRoomSyncOptions = {
  /** Current user id; myAttendee is null until it is known. */
  userId: ReadonlyRefOrGetter<UserId | undefined>;
};

/**
 * Sync for one meeting room: the room, its meetings and the live meeting's
 * attendees, kept live from socket events. The Query cache is the replica
 * (meetings have no TanStack DB collection); all cache writes happen here.
 */
export function useMeetingRoomSync(
  meetingRoomId: ReadonlyRefOrGetter<ArtifactId>,
  options: MeetingRoomSyncOptions,
) {
  const id = toReadonlyRef(meetingRoomId);
  const userId = toReadonlyRef(options.userId);
  const queryClient = useQueryClient();

  const roomQuery = useQuery({
    queryKey: computed(() => queryKeys.meetingRoom(id.value)),
    queryFn: async () => {
      const { meetingRoom } = await apiClient.getMeetingRoom(id.value);
      return meetingRoom;
    },
  });

  const meetingsQuery = useQuery({
    queryKey: computed(() => queryKeys.meetingRoomMeetings(id.value)),
    queryFn: async () => {
      const { meetings } = await apiClient.listMeetings(id.value);
      return meetings;
    },
    refetchInterval: (query) => {
      const meetings = query.state.data;
      if (!meetings?.length) return false;
      const pending = meetings.some(
        (meeting) =>
          meeting.transcriptionStatus === "pending" || meeting.notesStatus === "pending",
      );
      return pending ? 2_000 : false;
    },
  });

  const liveMeeting = computed(
    () => meetingsQuery.data.value?.find((meeting) => meeting.status === "live") ?? null,
  );

  const attendeesQuery = useQuery({
    queryKey: computed(() =>
      queryKeys.meetingAttendees(liveMeeting.value?.id ?? "none"),
    ),
    queryFn: async () => {
      const live = liveMeeting.value;
      if (!live) return [];
      const { attendees } = await apiClient.listMeetingAttendees(live.id);
      return attendees;
    },
    enabled: computed(() => liveMeeting.value !== null),
  });

  /** The current user’s own attendee row for the live meeting, if any. */
  const myAttendee = computed(() => {
    const currentUserId = userId.value;
    if (!currentUserId) return null;
    return (
      attendeesQuery.data.value?.find(
        (attendee) => attendee.userId === currentUserId && attendee.leftAt == null,
      ) ?? null
    );
  });

  /**
   * Live room state: the lobby and the in-call People panel update from socket
   * events instead of polling. A meeting start flips the lobby to Join / Ask to
   * join, a knock appears in the People panel, an admit enters the guest — all
   * with no refetch on the hot path. The meetings poll stays only for the
   * history pipeline (transcription/notes jobs complete outside this feature).
   */
  useMeetingRoom(id, {
    onMeetingUpdated: (meeting) => {
      if (meeting.meetingRoomArtifactId !== id.value) return;
      const live = liveMeeting.value;
      queryClient.setQueryData<MeetingView[]>(
        queryKeys.meetingRoomMeetings(id.value),
        (old) => applyMeetingUpdated(old, meeting),
      );
      if (live && live.id === meeting.id && didMeetingEnd(meeting)) {
        // The meeting is over for everyone: drop the previous call's attendees.
        clearAttendees(meeting.id);
      }
    },
    onAttendeeUpdated: (attendee) => {
      const live = liveMeeting.value;
      if (!live || attendee.meetingId !== live.id) return;
      queryClient.setQueryData<MeetingAttendeeView[]>(
        queryKeys.meetingAttendees(live.id),
        (old) => applyMeetingAttendeeUpdated(old, attendee),
      );
    },
    onReconnect: () => {
      // Events missed while disconnected are recovered by one refetch.
      void meetingsQuery.refetch();
      if (liveMeeting.value) void attendeesQuery.refetch();
    },
  });

  const room: ComputedRef<MeetingRoomView | undefined> = computed(
    () => roomQuery.data.value,
  );
  const meetings: ComputedRef<MeetingView[]> = computed(
    () => meetingsQuery.data.value ?? [],
  );
  const attendees: ComputedRef<MeetingAttendeeView[]> = computed(
    () => attendeesQuery.data.value ?? [],
  );

  async function reloadMeetings(): Promise<void> {
    await meetingsQuery.refetch();
  }

  async function reloadAttendees(): Promise<void> {
    await attendeesQuery.refetch();
  }

  async function refetchRoom(): Promise<void> {
    await roomQuery.refetch();
  }

  function clearAttendees(meetingId: MeetingId): void {
    queryClient.setQueryData<MeetingAttendeeView[]>(
      queryKeys.meetingAttendees(meetingId),
      [],
    );
  }

  return {
    room,
    meetings,
    attendees,
    liveMeeting,
    myAttendee,
    isRoomPending: computed(() => roomQuery.isPending.value),
    isRoomError: computed(() => roomQuery.isError.value),
    isMeetingsPending: computed(() => meetingsQuery.isPending.value),
    isMeetingsError: computed(() => meetingsQuery.isError.value),
    reloadMeetings,
    reloadAttendees,
    refetchRoom,
    clearAttendees,
  };
}
