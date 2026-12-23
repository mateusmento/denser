<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import type { MeetingLobbyPanelView } from "../types";
import MeetingCaptureToggles from "../presentationals/MeetingCaptureToggles.vue";
import MeetingJoinPolicyControl from "../presentationals/MeetingJoinPolicyControl.vue";
import MeetingLobbyPanel from "../presentationals/MeetingLobbyPanel.vue";

const { Story } = defineMeta({
  title: "features/meeting/MeetingLobbyPanel",
  component: MeetingLobbyPanel,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});

const base: Omit<MeetingLobbyPanelView, "phase"> = {
  roomTitle: "Engineering standup",
  joinPolicy: "open",
  cameraOn: true,
  micOn: false,
  attendees: [],
  previewStream: null,
  acting: false,
  canManageAttendees: false,
  previewName: "Mateus (you)",
  recordingActive: false,
  transcribing: false,
};

const idleHost: MeetingLobbyPanelView = { ...base, phase: "idle_host" };
const idleGuest: MeetingLobbyPanelView = { ...base, phase: "idle_guest" };
const liveOpen: MeetingLobbyPanelView = {
  ...base,
  phase: "live_open",
  attendees: [
    { id: "1", name: "Alice", admitted: true },
    { id: "2", name: "Bob", admitted: true },
  ],
};
const liveKnock: MeetingLobbyPanelView = {
  ...base,
  phase: "live_knock",
  joinPolicy: "knock",
  attendees: [{ id: "1", name: "Alice", admitted: true }],
};
const liveKnockHost: MeetingLobbyPanelView = {
  ...base,
  phase: "live_knock",
  joinPolicy: "knock",
  canManageAttendees: true,
  attendees: [
    { id: "1", name: "Alice", admitted: true },
    { id: "2", name: "Bob", admitted: true },
  ],
};
const waitingAdmit: MeetingLobbyPanelView = {
  ...base,
  phase: "waiting_admit",
  joinPolicy: "knock",
  attendees: [],
};
const micOn: MeetingLobbyPanelView = { ...base, phase: "live_open", micOn: true };
const liveOpenGuestRecording: MeetingLobbyPanelView = {
  ...base,
  phase: "live_open",
  recordingActive: true,
  transcribing: true,
  attendees: [{ id: "1", name: "Alice", admitted: true }],
};
</script>

<template>
  <Story as-child name="IdleHost">
    <MeetingLobbyPanel :view="idleHost" />
  </Story>
  <Story as-child name="IdleGuest">
    <MeetingLobbyPanel :view="idleGuest" />
  </Story>
  <Story as-child name="LiveOpen">
    <MeetingLobbyPanel :view="liveOpen" />
  </Story>
  <Story as-child name="LiveKnock">
    <MeetingLobbyPanel :view="liveKnock" />
  </Story>
  <Story as-child name="LiveKnockHost">
    <MeetingLobbyPanel :view="liveKnockHost" />
  </Story>
  <Story as-child name="WaitingAdmit">
    <MeetingLobbyPanel :view="waitingAdmit" />
  </Story>
  <Story as-child name="MicOn">
    <MeetingLobbyPanel :view="micOn" :mic-level="0.6" />
  </Story>
  <Story as-child name="LiveOpenGuestRecording">
    <MeetingLobbyPanel :view="liveOpenGuestRecording" />
  </Story>
  <Story as-child name="LiveKnockHostSlots">
    <MeetingLobbyPanel :view="liveKnockHost">
      <template #capture>
        <MeetingCaptureToggles
          :view="{ recordSession: true, transcribe: false, generateNotes: false }"
        />
      </template>
      <template #knock>
        <MeetingJoinPolicyControl :view="{ joinPolicy: 'knock' }" />
      </template>
    </MeetingLobbyPanel>
  </Story>
  <Story as-child name="Loading">
    <MeetingLobbyPanel :view="{ ...base, phase: 'loading' }" />
  </Story>
</template>
