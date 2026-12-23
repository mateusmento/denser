<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import type { MeetingInCallPanelView } from "../incall-types";
import MeetingInCallPanel from "../presentationals/MeetingInCallPanel.vue";

const { Story } = defineMeta({
  title: "features/meeting/MeetingInCallPanel",
  component: MeetingInCallPanel,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});

const connectedSpeaker: MeetingInCallPanelView = {
  phase: "connected",
  roomTitle: "Engineering standup",
  layoutMode: "speaker",
  cameraOn: true,
  micOn: true,
  screenSharing: false,
  canEnd: true,
  acting: false,
  attendees: [
    { id: "1", name: "Alice", admitted: true, waiting: false },
    { id: "2", name: "Bob", admitted: true, waiting: false },
    { id: "3", name: "Cara", admitted: true, waiting: false },
  ],
  canManageAttendees: true,
  tiles: [
    {
      id: "1",
      name: "Alice",
      isLocal: true,
      cameraOn: true,
      micOn: true,
      screenSharing: false,
      speaking: false,
      pinned: false,
    },
    {
      id: "2",
      name: "Bob",
      isLocal: false,
      cameraOn: true,
      micOn: false,
      screenSharing: true,
      speaking: true,
      pinned: true,
    },
    {
      id: "3",
      name: "Cara",
      isLocal: false,
      cameraOn: false,
      micOn: true,
      screenSharing: false,
      speaking: false,
      pinned: false,
    },
  ],
};

const connectedGrid: MeetingInCallPanelView = {
  ...connectedSpeaker,
  layoutMode: "grid",
  tiles: connectedSpeaker.tiles.map((tile) => ({ ...tile, pinned: false, speaking: false })),
};

const waitingGuest: MeetingInCallPanelView = {
  ...connectedSpeaker,
  attendees: [
    ...connectedSpeaker.attendees,
    { id: "4", name: "David", admitted: false, waiting: true },
  ],
};
</script>

<template>
  <Story as-child name="Speaker">
    <div class="flex h-[36rem] w-[42rem] flex-col">
      <MeetingInCallPanel :view="connectedSpeaker" />
    </div>
  </Story>
  <Story as-child name="Grid">
    <div class="flex h-[36rem] w-[42rem] flex-col">
      <MeetingInCallPanel :view="connectedGrid" />
    </div>
  </Story>
  <Story as-child name="WaitingGuest">
    <div class="flex h-[36rem] w-[42rem] flex-col">
      <MeetingInCallPanel :view="waitingGuest" />
    </div>
  </Story>
  <Story as-child name="Connecting">
    <div class="flex h-[36rem] w-[42rem] flex-col">
      <MeetingInCallPanel
        :view="{
          ...connectedSpeaker,
          phase: 'connecting',
          tiles: [],
        }"
      />
    </div>
  </Story>
</template>
