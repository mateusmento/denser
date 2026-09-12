<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import type { RecordingNotesPanelView } from "../notes-types";
import RecordingNotesPanel from "../presentationals/RecordingNotesPanel.vue";

const { Story } = defineMeta({
  title: "features/recording/RecordingNotesPanel",
  component: RecordingNotesPanel,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});

const idle: RecordingNotesPanelView = {
  state: "idle",
  canGenerate: true,
  generating: false,
  notesArtifactId: null,
  title: null,
};

const pending: RecordingNotesPanelView = {
  state: "pending",
  canGenerate: true,
  generating: false,
  notesArtifactId: "n1",
  title: "Meeting notes",
};

const ready: RecordingNotesPanelView = {
  state: "ready",
  canGenerate: true,
  generating: false,
  notesArtifactId: "n1",
  title: "Meeting notes",
};
</script>

<template>
  <Story as-child name="IdleReadyToGenerate">
    <div class="w-72">
      <RecordingNotesPanel :view="idle" />
    </div>
  </Story>
  <Story as-child name="Pending">
    <div class="w-72">
      <RecordingNotesPanel :view="pending" />
    </div>
  </Story>
  <Story as-child name="Ready">
    <div class="w-72">
      <RecordingNotesPanel :view="ready" />
    </div>
  </Story>
</template>
