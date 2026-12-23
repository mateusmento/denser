import type {
  ArtifactId,
  MeetingAttendeeId,
  MeetingAttendeeView,
  MeetingId,
  MeetingRoomView,
  MeetingView,
} from "@denser/contracts";
import { toast } from "@denser/design-system";
import { onUnmounted, reactive, ref, watch } from "vue";
import { apiClient } from "@/lib/api";
import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";

export type MeetingAdmissionOptions = {
  meetingRoomId: ReadonlyRefOrGetter<ArtifactId>;
  liveMeeting: ReadonlyRefOrGetter<MeetingView | null>;
  myAttendee: ReadonlyRefOrGetter<MeetingAttendeeView | null>;
  room: ReadonlyRefOrGetter<MeetingRoomView | undefined>;
  /** A capture patch is in flight; starting waits for it so the start reads settled flags. */
  isCaptureSaving: ReadonlyRefOrGetter<boolean>;
  reloadMeetings: () => Promise<void>;
  reloadAttendees: () => Promise<void>;
  clearAttendees: (meetingId: MeetingId) => void;
};

/**
 * The admission lifecycle for one meeting room: start, join/knock, admit,
 * leave/end and the knock withdrawal on unmount. Owns the waiting and
 * in-call ids and the admitted/rejected transitions of the guest's own row.
 */
export function useMeetingAdmission(options: MeetingAdmissionOptions) {
  const meetingRoomId = toReadonlyRef(options.meetingRoomId);
  const liveMeeting = toReadonlyRef(options.liveMeeting);
  const myAttendee = toReadonlyRef(options.myAttendee);
  const room = toReadonlyRef(options.room);
  const isCaptureSaving = toReadonlyRef(options.isCaptureSaving);

  const acting = ref(false);
  /** Attendee currently being admitted by the host, if any. */
  const actingAttendeeId = ref<MeetingAttendeeId | null>(null);
  const inCallMeetingId = ref<MeetingId | null>(null);
  /** Live meeting the current guest knocked on and is waiting to be admitted to. */
  const waitingMeetingId = ref<MeetingId | null>(null);

  watch(myAttendee, (mine) => {
    if (!waitingMeetingId.value || !mine) return;
    if (mine.admitted) {
      waitingMeetingId.value = null;
      inCallMeetingId.value = mine.meetingId;
    } else if (mine.admitState === "rejected") {
      waitingMeetingId.value = null;
      toast("Your request to join was declined");
    }
  });

  watch(liveMeeting, (live) => {
    if (!live) {
      // No live meeting: nobody can be waiting or in a call anymore.
      waitingMeetingId.value = null;
      inCallMeetingId.value = null;
    }
  });

  async function onStart() {
    if (acting.value || isCaptureSaving.value) return;
    acting.value = true;
    try {
      const currentRoom = room.value;
      const { meeting } = await apiClient.startMeeting(meetingRoomId.value, {
        recordSession: currentRoom?.recordSession ?? false,
        transcribe: currentRoom?.transcribe ?? false,
        generateNotes: currentRoom?.generateNotes ?? false,
      });
      await options.reloadMeetings();
      inCallMeetingId.value = meeting.id;
    } catch {
      // leave lobby; user can retry
    } finally {
      acting.value = false;
    }
  }

  async function onJoin() {
    const live = liveMeeting.value;
    if (!live || acting.value) return;
    acting.value = true;
    try {
      const { attendee } = await apiClient.joinMeeting(live.id);
      if (attendee.admitted) {
        inCallMeetingId.value = live.id;
        await options.reloadMeetings();
      } else {
        // POST /join returns 200 with a waiting attendee row; the 403 gate is on join-credentials.
        waitingMeetingId.value = live.id;
        await options.reloadAttendees();
      }
    } catch {
      toast("Couldn’t join this meeting");
    } finally {
      acting.value = false;
    }
  }

  function onCancelKnock() {
    const waitingId = waitingMeetingId.value;
    waitingMeetingId.value = null;
    if (waitingId) {
      apiClient.leaveMeeting(waitingId).catch(() => undefined);
    }
  }

  async function onAdmit(attendeeId: string) {
    const live = liveMeeting.value;
    if (!live || actingAttendeeId.value) return;
    // The lobby panel only carries plain string ids; the id is a branded
    // MeetingAttendeeId at the API boundary.
    const id = attendeeId as MeetingAttendeeId;
    actingAttendeeId.value = id;
    try {
      await apiClient.admitMeetingAttendee(live.id, id);
      await options.reloadAttendees();
    } catch {
      toast("Couldn’t admit this person");
    } finally {
      actingAttendeeId.value = null;
    }
  }

  function onLeftCall() {
    inCallMeetingId.value = null;
    options.reloadMeetings().catch(() => undefined);
  }

  function onEndedCall() {
    const endedId = inCallMeetingId.value;
    inCallMeetingId.value = null;
    waitingMeetingId.value = null;
    if (endedId) {
      options.clearAttendees(endedId);
    }
    options.reloadMeetings().catch(() => undefined);
  }

  onUnmounted(() => {
    if (waitingMeetingId.value) {
      // Withdraw the knock so the host does not keep seeing a stale request.
      apiClient.leaveMeeting(waitingMeetingId.value).catch(() => undefined);
    }
  });

  return reactive({
    acting,
    actingAttendeeId,
    inCallMeetingId,
    waitingMeetingId,
    onStart,
    onJoin,
    onCancelKnock,
    onAdmit,
    onLeftCall,
    onEndedCall,
  });
}
