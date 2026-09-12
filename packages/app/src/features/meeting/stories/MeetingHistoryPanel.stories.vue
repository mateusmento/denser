<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import type { MeetingHistoryPanelView } from "../history-types";
import MeetingHistoryPanel from "../presentationals/MeetingHistoryPanel.vue";

const { Story } = defineMeta({
  title: "features/meeting/MeetingHistoryPanel",
  component: MeetingHistoryPanel,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});

const ready: MeetingHistoryPanelView = {
  state: "ready",
  roomTitle: "Engineering standup",
  meetings: [
    {
      id: "m1",
      status: "ended",
      startedAtLabel: "Sep 10, 9:00 AM",
      endedAtLabel: "9:28 AM",
      recordingArtifactId: "rec-1",
      transcriptionId: "tr-1",
      notesArtifactId: "notes-1",
      transcriptionStatus: "ready",
      notesStatus: "ready",
    },
    {
      id: "m2",
      status: "live",
      startedAtLabel: "Today, 10:02 AM",
      endedAtLabel: null,
      recordingArtifactId: null,
      transcriptionId: null,
      notesArtifactId: null,
      transcriptionStatus: "none",
      notesStatus: "none",
    },
  ],
};

const empty: MeetingHistoryPanelView = {
  state: "empty",
  roomTitle: "Engineering standup",
  meetings: [],
};
</script>

<template>
  <Story as-child name="Ready">
    <div class="w-96">
      <MeetingHistoryPanel :view="ready" />
    </div>
  </Story>
  <Story as-child name="Empty">
    <div class="w-96">
      <MeetingHistoryPanel :view="empty" />
    </div>
  </Story>
  <Story as-child name="Loading">
    <div class="w-96">
      <MeetingHistoryPanel :view="{ ...empty, state: 'loading' }" />
    </div>
  </Story>
</template>
