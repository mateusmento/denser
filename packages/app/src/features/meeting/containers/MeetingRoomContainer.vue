<script setup lang="ts">
import type {
  ArtifactId,
  MeetingJoinPolicy,
  UserId,
} from "@denser/contracts";
import { toast } from "@denser/design-system";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useQueryClient } from "@tanstack/vue-query";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { useAuthSession } from "@/modules/auth/composables/useAuthSession";
import { useCameraPreview } from "../composables/useCameraPreview";
import { useMeetingAdmission } from "../composables/useMeetingAdmission";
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
const captureSaving = ref(false);
const joinPolicySaving = ref(false);

const sync = useMeetingRoomSync(computed(() => props.meetingRoomId), { userId });

const admission = useMeetingAdmission({
  meetingRoomId: computed(() => props.meetingRoomId),
  liveMeeting: sync.liveMeeting,
  myAttendee: sync.myAttendee,
  room: sync.room,
  isCaptureSaving: captureSaving,
  reloadMeetings: sync.reloadMeetings,
  reloadAttendees: sync.reloadAttendees,
  clearAttendees: sync.clearAttendees,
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
  computed(() => cameraOn.value && admission.inCallMeetingId.value === null),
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
      acting: admission.acting.value,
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
    waitingToJoin: admission.waitingMeetingId.value === live?.id,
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
    acting: admission.acting.value,
    canManageAttendees: isHost.value,
    actingAttendeeId: admission.actingAttendeeId.value,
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

</script>

<template>
  <div class="flex h-full min-h-0 flex-1 flex-col" data-slot="meeting-room-surface">
    <MeetingInCallContainer
      v-if="admission.inCallMeetingId"
      :meeting-id="admission.inCallMeetingId"
      :room-title="roomTitle"
      :can-end="isHost"
      :camera-on="cameraOn"
      :mic-on="micOn"
      :attendees="inCallAttendees"
      :can-manage-attendees="isHost"
      :acting-attendee-id="admission.actingAttendeeId"
      :recording-active="recordingActive"
      class="min-h-0 flex-1"
      @left="admission.onLeftCall"
      @ended="admission.onEndedCall"
      @admit="admission.onAdmit"
    />

    <MeetingRoomShell v-else :room-title="roomTitle">
      <template #room>
        <MeetingLobbyPanel
          :view="lobbyView"
          @start="admission.onStart()"
          @join="admission.onJoin()"
          @ask-to-join="admission.onJoin()"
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
