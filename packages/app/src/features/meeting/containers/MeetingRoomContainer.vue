<script setup lang="ts">
import type {
  ArtifactId,
  MeetingAttendeeId,
  MeetingId,
  MeetingJoinPolicy,
  UserId,
} from "@denser/contracts";
import { toast } from "@denser/design-system";
import { computed, onUnmounted, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useQueryClient } from "@tanstack/vue-query";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { useAuthSession } from "@/modules/auth/composables/useAuthSession";
import { useCameraPreview } from "../composables/useCameraPreview";
import { useMeetingRoomSync } from "../composables/useMeetingRoomSync";
import MeetingCaptureToggles from "../presentationals/MeetingCaptureToggles.vue";
import MeetingJoinPolicyControl, {
  type MeetingJoinPolicyControlView,
} from "../presentationals/MeetingJoinPolicyControl.vue";
import MeetingHistoryPanel from "../presentationals/MeetingHistoryPanel.vue";
import MeetingLobbyPanel from "../presentationals/MeetingLobbyPanel.vue";
import MeetingRoomShell from "../presentationals/MeetingRoomShell.vue";
import MeetingInCallContainer from "./MeetingInCallContainer.vue";
import type { MeetingHistoryPanelView, MeetingHistoryRowView } from "../history-types";
import type { MeetingLobbyPanelView } from "../types";
import {
  applyJoinPolicy,
  buildJoinPolicyPatchInput,
  mapInCallAttendees,
  resolveLobbyAttendees,
  resolveLobbyPhase,
} from "../lib/lobby-view.js";

const props = defineProps<{
  meetingRoomId: ArtifactId;
}>();

const router = useRouter();
const queryClient = useQueryClient();
const { user } = useAuthSession();
const userId = computed(() => user.value?.id as UserId | undefined);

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

const sync = useMeetingRoomSync(computed(() => props.meetingRoomId), { userId });

watch(sync.myAttendee, (mine) => {
  if (!waitingMeetingId.value || !mine) return;
  if (mine.admitted) {
    waitingMeetingId.value = null;
    inCallMeetingId.value = mine.meetingId;
  } else if (mine.admitState === "rejected") {
    waitingMeetingId.value = null;
    toast("Your request to join was declined");
  }
});

watch(sync.liveMeeting, (live) => {
  if (!live) {
    // No live meeting: nobody can be waiting or in a call anymore.
    waitingMeetingId.value = null;
    inCallMeetingId.value = null;
  }
});

const roomTitle = computed(
  () => sync.room.value?.title?.trim() || "Meeting room",
);

const isHost = computed(() => {
  const room = sync.room.value;
  const currentUserId = userId.value;
  if (!room || !currentUserId) return false;
  return room.hostUserIds.includes(currentUserId) || room.createdBy === currentUserId;
});

/** Local camera preview, only while the lobby is shown. */
const { stream: previewStream } = useCameraPreview(
  computed(() => cameraOn.value && inCallMeetingId.value === null),
);

const lobbyView = computed((): MeetingLobbyPanelView => {
  const room = sync.room.value;
  if (sync.isRoomPending.value) {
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
  if (sync.isRoomError.value || !room) {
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

  const live = sync.liveMeeting.value;
  const phase = resolveLobbyPhase({
    isHost: isHost.value,
    live: live !== null,
    joinPolicy: room.joinPolicy,
    waitingToJoin: waitingMeetingId.value === live?.id,
    myAttendee: sync.myAttendee.value,
  });

  return {
    phase,
    roomTitle: room.title || "Meeting room",
    joinPolicy: room.joinPolicy,
    cameraOn: cameraOn.value,
    micOn: micOn.value,
    attendees: resolveLobbyAttendees(live, sync.attendees.value),
    previewStream: previewStream.value,
    acting: acting.value,
    canManageAttendees: isHost.value,
    actingAttendeeId: actingAttendeeId.value,
  };
});

const inCallAttendees = computed(() =>
  mapInCallAttendees(sync.attendees.value),
);

/** Capture is running when the live meeting (or the room, before it starts) asks for recording or transcription. */
const recordingActive = computed(() => {
  const live = sync.liveMeeting.value;
  const room = sync.room.value;
  const record = live?.recordSession ?? room?.recordSession ?? false;
  const transcribe = live?.transcribe ?? room?.transcribe ?? false;
  return record || transcribe;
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
  const room = sync.room.value;
  if (sync.isMeetingsPending.value || sync.isRoomPending.value) {
    return { state: "loading", roomTitle: room?.title || "Meeting room", meetings: [] };
  }
  if (sync.isMeetingsError.value) {
    return {
      state: "error",
      roomTitle: room?.title || "Meeting room",
      meetings: [],
      errorMessage: "Couldn’t load meetings.",
    };
  }
  const meetings = sync.meetings.value;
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
  const room = sync.room.value;
  return {
    recordSession: room?.recordSession ?? false,
    transcribe: room?.transcribe ?? false,
    generateNotes: room?.generateNotes ?? false,
    disabled: !isHost.value || captureSaving.value,
  };
});

const joinPolicyView = computed((): MeetingJoinPolicyControlView => {
  const room = sync.room.value;
  return {
    joinPolicy: room?.joinPolicy ?? "open",
    disabled: !isHost.value || joinPolicySaving.value,
  };
});

async function onStart() {
  if (acting.value || captureSaving.value) return;
  acting.value = true;
  try {
    const room = sync.room.value;
    const { meeting } = await apiClient.startMeeting(props.meetingRoomId, {
      recordSession: room?.recordSession ?? false,
      transcribe: room?.transcribe ?? false,
      generateNotes: room?.generateNotes ?? false,
    });
    await sync.reloadMeetings();
    inCallMeetingId.value = meeting.id;
  } catch {
    // leave lobby; user can retry
  } finally {
    acting.value = false;
  }
}

async function onJoin() {
  const live = sync.liveMeeting.value;
  if (!live || acting.value) return;
  acting.value = true;
  try {
    const { attendee } = await apiClient.joinMeeting(live.id);
    if (attendee.admitted) {
      inCallMeetingId.value = live.id;
      await sync.reloadMeetings();
    } else {
      // POST /join returns 200 with a waiting attendee row; the 403 gate is on join-credentials.
      waitingMeetingId.value = live.id;
      await sync.reloadAttendees();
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
  const live = sync.liveMeeting.value;
  if (!live || actingAttendeeId.value) return;
  // The lobby panel only carries plain string ids; the id is a branded
  // MeetingAttendeeId at the API boundary.
  const id = attendeeId as MeetingAttendeeId;
  actingAttendeeId.value = id;
  try {
    await apiClient.admitMeetingAttendee(live.id, id);
    await sync.reloadAttendees();
  } catch {
    toast("Couldn’t admit this person");
  } finally {
    actingAttendeeId.value = null;
  }
}

async function onCaptureUpdate(
  patch: Partial<{ recordSession: boolean; transcribe: boolean; generateNotes: boolean }>,
) {
  const room = sync.room.value;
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
    await sync.refetchRoom();
  } finally {
    captureSaving.value = false;
  }
}

async function onJoinPolicyUpdate(patch: { joinPolicy: MeetingJoinPolicy }) {
  const room = sync.room.value;
  if (!room || !isHost.value || joinPolicySaving.value) return;
  if (patch.joinPolicy === room.joinPolicy) return;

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
    await sync.refetchRoom();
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
  sync.reloadMeetings().catch(() => undefined);
}

function onEndedCall() {
  const endedId = inCallMeetingId.value;
  inCallMeetingId.value = null;
  waitingMeetingId.value = null;
  if (endedId) {
    sync.clearAttendees(endedId);
  }
  sync.reloadMeetings().catch(() => undefined);
}

onUnmounted(() => {
  if (waitingMeetingId.value) {
    // Withdraw the knock so the host does not keep seeing a stale request.
    apiClient.leaveMeeting(waitingMeetingId.value).catch(() => undefined);
  }
});
</script>

<template>
  <div class="flex h-full min-h-0 flex-1 flex-col" data-slot="meeting-room-surface">
    <MeetingInCallContainer
      v-if="inCallMeetingId"
      :meeting-id="inCallMeetingId"
      :room-title="roomTitle"
      :can-end="isHost"
      :camera-on="cameraOn"
      :mic-on="micOn"
      :attendees="inCallAttendees"
      :can-manage-attendees="isHost"
      :acting-attendee-id="actingAttendeeId"
      :recording-active="recordingActive"
      class="min-h-0 flex-1"
      @left="onLeftCall"
      @ended="onEndedCall"
      @admit="onAdmit"
    />

    <MeetingRoomShell v-else :room-title="roomTitle">
      <template #room>
        <MeetingLobbyPanel
          :view="lobbyView"
          @start="onStart()"
          @join="onJoin()"
          @ask-to-join="onAskToJoin()"
          @toggle-camera="cameraOn = !cameraOn"
          @toggle-mic="micOn = !micOn"
          @retry="sync.refetchRoom()"
        >
          <template #options>
            <div class="space-y-5">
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
          </template>
        </MeetingLobbyPanel>
      </template>
      <template #history>
        <MeetingHistoryPanel
          :view="historyView"
          @retry="sync.reloadMeetings()"
          @open-meeting="() => undefined"
          @open-recording="onOpenRecording"
          @open-notes="onOpenNotes"
        />
      </template>
    </MeetingRoomShell>
  </div>
</template>
