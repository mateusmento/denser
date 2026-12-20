<script setup lang="ts">
import type { ArtifactId, MeetingAttendeeId, MeetingId, MeetingJoinPolicy, UserId } from "@denser/contracts";
import { ScrollArea, Skeleton, toast } from "@denser/design-system";
import { computed, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useQuery, useQueryClient } from "@tanstack/vue-query";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { useAuthSession } from "@/modules/auth/composables/useAuthSession";
import MeetingCaptureToggles from "../presentationals/MeetingCaptureToggles.vue";
import MeetingJoinPolicyControl, {
  type MeetingJoinPolicyControlView,
} from "../presentationals/MeetingJoinPolicyControl.vue";
import MeetingHistoryPanel from "../presentationals/MeetingHistoryPanel.vue";
import MeetingLobbyPanel from "../presentationals/MeetingLobbyPanel.vue";
import MeetingInCallContainer from "./MeetingInCallContainer.vue";
import type { MeetingHistoryPanelView, MeetingHistoryRowView } from "../history-types";
import type { MeetingLobbyPanelView } from "../types";
import {
  applyJoinPolicy,
  buildJoinPolicyPatchInput,
  mapLobbyAttendees,
  resolveLobbyPhase,
} from "../lib/lobby-view.js";

const props = defineProps<{
  meetingRoomId: ArtifactId;
}>();

const router = useRouter();
const queryClient = useQueryClient();
const { user } = useAuthSession();

const cameraOn = ref(true);
const micOn = ref(true);
const acting = ref(false);
const captureSaving = ref(false);
const joinPolicySaving = ref(false);
const inCallMeetingId = ref<MeetingId | null>(null);
/** Live meeting the current guest knocked on and is waiting to be admitted to. */
const waitingMeetingId = ref<MeetingId | null>(null);
/** Attendee currently being admitted by the host, if any. */
const actingAttendeeId = ref<MeetingAttendeeId | null>(null);

const roomQuery = useQuery({
  queryKey: computed(() => queryKeys.meetingRoom(props.meetingRoomId)),
  queryFn: async () => {
    const { meetingRoom } = await apiClient.getMeetingRoom(props.meetingRoomId);
    return meetingRoom;
  },
});

const meetingsQuery = useQuery({
  queryKey: computed(() => queryKeys.meetingRoomMeetings(props.meetingRoomId)),
  queryFn: async () => {
    const { meetings } = await apiClient.listMeetings(props.meetingRoomId);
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
  refetchInterval: (query) => {
    if (!liveMeeting.value) return false;
    // Poll while the guest is waiting to be admitted, or while the host
    // has waiting attendees to review.
    if (waitingMeetingId.value) return 2_000;
    const attendees = query.state.data;
    if (
      isHost.value &&
      attendees?.some(
        (attendee) => !attendee.admitted && attendee.admitState === "waiting",
      )
    ) {
      return 2_000;
    }
    return false;
  },
});

/** The current user’s own attendee row for the live meeting, if any. */
const myAttendee = computed(() => {
  const userId = user.value?.id;
  if (!userId) return null;
  return (
    attendeesQuery.data.value?.find(
      (attendee) => attendee.userId === userId && attendee.leftAt == null,
    ) ?? null
  );
});

// When the host admits (or rejects) a waiting guest, move them out of the
// waiting state: admitted guests enter the call, rejected guests go back
// to knocking with a toast.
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
  if (!live) waitingMeetingId.value = null;
});

const roomTitle = computed(
  () => roomQuery.data.value?.title?.trim() || "Meeting room",
);

const isHost = computed(() => {
  const room = roomQuery.data.value;
  const userId = user.value?.id as UserId | undefined;
  if (!room || !userId) return false;
  return room.hostUserIds.includes(userId) || room.createdBy === userId;
});

const lobbyView = computed((): MeetingLobbyPanelView => {
  const room = roomQuery.data.value;
  if (roomQuery.isPending.value) {
    return {
      phase: "loading",
      roomTitle: "Meeting room",
      joinPolicy: "open",
      cameraOn: cameraOn.value,
      micOn: micOn.value,
      attendees: [],
      acting: acting.value,
      canManageAttendees: false,
    };
  }
  if (roomQuery.isError.value || !room) {
    return {
      phase: "error",
      roomTitle: "Meeting room",
      joinPolicy: "open",
      cameraOn: cameraOn.value,
      micOn: micOn.value,
      attendees: [],
      acting: false,
      canManageAttendees: false,
      errorMessage: "Couldn’t load this meeting room.",
    };
  }

  const live = liveMeeting.value;
  const phase = resolveLobbyPhase({
    isHost: isHost.value,
    live: live !== null,
    joinPolicy: room.joinPolicy,
    waitingToJoin: waitingMeetingId.value === live?.id,
    myAttendee: myAttendee.value,
  });

  return {
    phase,
    roomTitle: room.title || "Meeting room",
    joinPolicy: room.joinPolicy,
    cameraOn: cameraOn.value,
    micOn: micOn.value,
    attendees: mapLobbyAttendees(attendeesQuery.data.value ?? []),
    acting: acting.value,
    canManageAttendees: isHost.value,
    actingAttendeeId: actingAttendeeId.value,
  };
});

function formatMeetingTime(value: string | null | undefined): string | null {
  if (!value) return null;
  try {
    return new Date(value).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return value;
  }
}

const historyView = computed((): MeetingHistoryPanelView => {
  const room = roomQuery.data.value;
  if (meetingsQuery.isPending.value || roomQuery.isPending.value) {
    return { state: "loading", roomTitle: room?.title || "Meeting room", meetings: [] };
  }
  if (meetingsQuery.isError.value) {
    return {
      state: "error",
      roomTitle: room?.title || "Meeting room",
      meetings: [],
      errorMessage: "Couldn’t load meetings.",
    };
  }
  const meetings = meetingsQuery.data.value ?? [];
  if (meetings.length === 0) {
    return { state: "empty", roomTitle: room?.title || "Meeting room", meetings: [] };
  }
  const rows: MeetingHistoryRowView[] = meetings.map((meeting) => ({
    id: meeting.id,
    status: meeting.status,
    startedAtLabel: formatMeetingTime(meeting.startedAt),
    endedAtLabel: formatMeetingTime(meeting.endedAt),
    recordingArtifactId: meeting.recordingArtifactId,
    transcriptionId: meeting.transcriptionId,
    notesArtifactId: meeting.notesArtifactId,
    transcriptionStatus: meeting.transcriptionStatus,
    notesStatus: meeting.notesStatus,
  }));
  return { state: "ready", roomTitle: room?.title || "Meeting room", meetings: rows };
});

const captureView = computed(() => {
  const room = roomQuery.data.value;
  return {
    recordSession: room?.recordSession ?? false,
    transcribe: room?.transcribe ?? false,
    generateNotes: room?.generateNotes ?? false,
    // Don’t tie to `acting` — that disabled the switches during Start/Join and
    // made controlled Switches snap back before the PATCH landed.
    disabled: !isHost.value || captureSaving.value,
  };
});

const joinPolicyView = computed((): MeetingJoinPolicyControlView => {
  const room = roomQuery.data.value;
  return {
    joinPolicy: room?.joinPolicy ?? "open",
    disabled: !isHost.value || joinPolicySaving.value,
  };
});

async function reloadMeetings() {
  await meetingsQuery.refetch();
}

async function onStart() {
  if (acting.value || captureSaving.value) return;
  acting.value = true;
  try {
    const room = roomQuery.data.value;
    const { meeting } = await apiClient.startMeeting(props.meetingRoomId, {
      recordSession: room?.recordSession ?? false,
      transcribe: room?.transcribe ?? false,
      generateNotes: room?.generateNotes ?? false,
    });
    await reloadMeetings();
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
      await reloadMeetings();
    } else {
      // Knock room: POST /join returns 200 with a waiting attendee row
      // (admitted: false) — the 403 gate is on join-credentials, not join.
      // Stay in the lobby in the waiting state until the host admits.
      waitingMeetingId.value = live.id;
      await attendeesQuery.refetch();
    }
  } catch {
    toast("Couldn’t join this meeting");
  } finally {
    acting.value = false;
  }
}

async function onAskToJoin() {
  await onJoin();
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
    await attendeesQuery.refetch();
  } catch {
    toast("Couldn’t admit this person");
  } finally {
    actingAttendeeId.value = null;
  }
}

async function onCaptureUpdate(
  patch: Partial<{ recordSession: boolean; transcribe: boolean; generateNotes: boolean }>,
) {
  const room = roomQuery.data.value;
  if (!room || !isHost.value || captureSaving.value) return;

  const previous = room;
  queryClient.setQueryData(queryKeys.meetingRoom(props.meetingRoomId), {
    ...room,
    ...patch,
  });
  captureSaving.value = true;
  try {
    const { meetingRoom } = await apiClient.patchMeetingRoom(props.meetingRoomId, {
      ...patch,
      version: previous.version,
    });
    queryClient.setQueryData(queryKeys.meetingRoom(props.meetingRoomId), meetingRoom);
  } catch {
    queryClient.setQueryData(queryKeys.meetingRoom(props.meetingRoomId), previous);
    toast("Couldn’t update capture settings");
    await roomQuery.refetch();
  } finally {
    captureSaving.value = false;
  }
}

async function onJoinPolicyUpdate(patch: { joinPolicy: MeetingJoinPolicy }) {
  const room = roomQuery.data.value;
  if (!room || !isHost.value || joinPolicySaving.value) return;
  if (patch.joinPolicy === room.joinPolicy) return;

  // Same optimistic pattern as onCaptureUpdate: update the cached room so
  // the lobby phase flips immediately, PATCH with the room version, and
  // roll back + toast on failure or version conflict.
  const previous = room;
  queryClient.setQueryData(
    queryKeys.meetingRoom(props.meetingRoomId),
    applyJoinPolicy(room, patch.joinPolicy),
  );
  joinPolicySaving.value = true;
  try {
    const { meetingRoom } = await apiClient.patchMeetingRoom(
      props.meetingRoomId,
      buildJoinPolicyPatchInput(previous.version, patch.joinPolicy),
    );
    queryClient.setQueryData(queryKeys.meetingRoom(props.meetingRoomId), meetingRoom);
  } catch {
    queryClient.setQueryData(queryKeys.meetingRoom(props.meetingRoomId), previous);
    toast("Couldn’t update join policy");
    await roomQuery.refetch();
  } finally {
    joinPolicySaving.value = false;
  }
}

function onOpenRecording(recordingArtifactId: string) {
  router.push({ name: "recording", params: { recordingId: recordingArtifactId } }).catch(() => undefined);
}

function onOpenNotes(notesArtifactId: string) {
  router.push({ name: "document", params: { documentId: notesArtifactId } }).catch(() => undefined);
}

function onLeftCall() {
  inCallMeetingId.value = null;
  reloadMeetings().catch(() => undefined);
}

onUnmounted(() => {
  if (waitingMeetingId.value) {
    // Withdraw the knock so the host does not keep seeing a stale request.
    apiClient.leaveMeeting(waitingMeetingId.value).catch(() => undefined);
  }
});
</script>

<template>
  <ScrollArea class="h-full min-h-0 flex-1" data-slot="meeting-room-surface">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-10">
      <header class="space-y-1">
        <p class="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Meeting room
        </p>
        <h1 class="text-2xl font-semibold tracking-tight">
          <Skeleton v-if="roomQuery.isPending.value" class="h-8 w-64" />
          <template v-else>{{ roomTitle }}</template>
        </h1>
      </header>

      <MeetingInCallContainer
        v-if="inCallMeetingId"
        :meeting-id="inCallMeetingId"
        :room-title="roomTitle"
        :can-end="isHost"
        @left="onLeftCall"
        @ended="onLeftCall"
      />

      <div v-else class="grid gap-6 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]">
        <div class="space-y-4">
          <MeetingLobbyPanel
            :view="lobbyView"
            @start="onStart()"
            @join="onJoin()"
            @ask-to-join="onAskToJoin()"
            @admit="onAdmit"
            @toggle-camera="cameraOn = !cameraOn"
            @toggle-mic="micOn = !micOn"
            @retry="roomQuery.refetch()"
          />
          <MeetingCaptureToggles
            v-if="isHost"
            :view="captureView"
            @update="onCaptureUpdate"
          />
          <MeetingJoinPolicyControl
            v-if="isHost"
            :view="joinPolicyView"
            @update="onJoinPolicyUpdate"
          />
        </div>
        <MeetingHistoryPanel
          :view="historyView"
          @retry="reloadMeetings()"
          @open-meeting="() => undefined"
          @open-recording="onOpenRecording"
          @open-notes="onOpenNotes"
        />
      </div>
    </div>
  </ScrollArea>
</template>
