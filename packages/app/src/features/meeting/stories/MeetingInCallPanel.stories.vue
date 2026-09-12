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
</script>

<template>
  <Story as-child name="Speaker">
    <div class="w-[42rem]">
      <MeetingInCallPanel :view="connectedSpeaker" />
    </div>
  </Story>
  <Story as-child name="Grid">
    <div class="w-[42rem]">
      <MeetingInCallPanel :view="connectedGrid" />
    </div>
  </Story>
  <Story as-child name="Connecting">
    <div class="w-[42rem]">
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
