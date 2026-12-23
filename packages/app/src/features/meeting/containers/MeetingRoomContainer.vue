<script setup lang="ts">
import type { ArtifactId, UserId } from "@denser/contracts";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useAuthSession } from "@/modules/auth/composables/useAuthSession";
import { useCameraPreview } from "../composables/useCameraPreview";
import { useMeetingAdmission } from "../composables/useMeetingAdmission";
import { useMeetingRoomSettings } from "../composables/useMeetingRoomSettings";
import { useMeetingRoomSync } from "../composables/useMeetingRoomSync";
import { useMicLevel } from "../composables/useMicLevel";
import MeetingCaptureToggles from "../presentationals/MeetingCaptureToggles.vue";
import MeetingJoinPolicyControl, {
  type MeetingJoinPolicyControlView,
} from "../presentationals/MeetingJoinPolicyControl.vue";
import MeetingHistoryPanel from "../presentationals/MeetingHistoryPanel.vue";
import MeetingLobbyPanel from "../presentationals/MeetingLobbyPanel.vue";
import MeetingRoomShell from "../presentationals/MeetingRoomShell.vue";
import MeetingInCallContainer from "./MeetingInCallContainer.vue";
import {
  buildHistoryView,
  buildLobbyView,
  isMeetingHost,
  mapInCallAttendees,
  resolveRecordingActive,
} from "../lib/lobby-view.js";

const props = defineProps<{
  meetingRoomId: ArtifactId;
}>();

const router = useRouter();
const { user } = useAuthSession();
const userId = computed(() => user.value?.id as UserId | undefined);

const cameraOn = ref(true);
const micOn = ref(true);

const sync = useMeetingRoomSync(computed(() => props.meetingRoomId), { userId });

const roomTitle = computed(
  () => sync.room.value?.title?.trim() || "Meeting room",
);

const isHost = computed(() => isMeetingHost(sync.room.value, userId.value));

const settings = useMeetingRoomSettings({
  meetingRoomId: computed(() => props.meetingRoomId),
  room: sync.room,
  isHost,
  reloadRoom: sync.refetchRoom,
});

const admission = useMeetingAdmission({
  meetingRoomId: computed(() => props.meetingRoomId),
  liveMeeting: sync.liveMeeting,
  myAttendee: sync.myAttendee,
  room: sync.room,
  isCaptureSaving: settings.captureSaving,
  reloadMeetings: sync.reloadMeetings,
  reloadAttendees: sync.reloadAttendees,
  clearAttendees: sync.clearAttendees,
});

/** Local camera preview, only while the lobby is shown. */
const { stream: previewStream } = useCameraPreview(
  computed(() => cameraOn.value && admission.inCallMeetingId === null),
  { micOn },
);

/** Live mic level from the preview stream, for the lobby name-chip meter. */
const { level: micLevel } = useMicLevel(previewStream, micOn);

const lobbyView = computed(() =>
  buildLobbyView({
    isRoomPending: sync.isRoomPending.value,
    isRoomError: sync.isRoomError.value,
    room: sync.room.value,
    live: sync.liveMeeting.value,
    isHost: isHost.value,
    waitingToJoin: admission.waitingMeetingId === sync.liveMeeting.value?.id,
    myAttendee: sync.myAttendee.value,
    displayName: user.value?.name ?? null,
    cameraOn: cameraOn.value,
    micOn: micOn.value,
    attendees: sync.attendees.value,
    previewStream: previewStream.value,
    acting: admission.acting,
    actingAttendeeId: admission.actingAttendeeId,
  }),
);

const inCallAttendees = computed(() =>
  mapInCallAttendees(sync.attendees.value),
);

const recordingActive = computed(() =>
  resolveRecordingActive(sync.liveMeeting.value, sync.room.value),
);

const historyView = computed(() =>
  buildHistoryView({
    isMeetingsPending: sync.isMeetingsPending.value,
    isRoomPending: sync.isRoomPending.value,
    isMeetingsError: sync.isMeetingsError.value,
    room: sync.room.value,
    meetings: sync.meetings.value,
  }),
);

const captureView = computed(() => {
  const room = sync.room.value;
  return {
    recordSession: room?.recordSession ?? false,
    transcribe: room?.transcribe ?? false,
    generateNotes: room?.generateNotes ?? false,
    disabled: !isHost.value || settings.captureSaving.value,
  };
});

const joinPolicyView = computed((): MeetingJoinPolicyControlView => {
  const room = sync.room.value;
  return {
    joinPolicy: room?.joinPolicy ?? "open",
    disabled: !isHost.value || settings.joinPolicySaving.value,
  };
});

function onOpenRecording(recordingArtifactId: string) {
  router.push({ name: "recording", params: { recordingId: recordingArtifactId } }).catch(() => undefined);
}

function onOpenNotes(notesArtifactId: string) {
  router.push({ name: "document", params: { documentId: notesArtifactId } }).catch(() => undefined);
}

</script>

<template>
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
        :mic-level="micLevel"
        @start="admission.onStart()"
        @join="admission.onJoin()"
        @ask-to-join="admission.onJoin()"
        @cancel-knock="admission.onCancelKnock"
        @toggle-camera="cameraOn = !cameraOn"
        @toggle-mic="micOn = !micOn"
        @retry="sync.refetchRoom()"
      >
        <template v-if="isHost" #capture>
          <MeetingCaptureToggles :view="captureView" @update="settings.onCaptureUpdate" />
        </template>
        <template v-if="isHost" #knock>
          <MeetingJoinPolicyControl
            :view="joinPolicyView"
            @update="settings.onJoinPolicyUpdate"
          />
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
</template>
