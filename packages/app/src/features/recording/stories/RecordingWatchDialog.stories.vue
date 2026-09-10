<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import { ref } from "vue";
import RecordingWatchDialog from "../presentationals/RecordingWatchDialog.vue";
import type { RecordingWatchSurfaceView } from "../types";

const { Story } = defineMeta({
  title: "features/recording/RecordingWatchDialog",
  component: RecordingWatchDialog,
  tags: ["autodocs"],
});

const FIXTURE_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

const readyView: RecordingWatchSurfaceView = {
  state: "ready",
  title: "Sprint demo",
  url: FIXTURE_URL,
  reactions: [
    { emoji: "👍", count: 2, mine: true },
  ],
};

const loadingView: RecordingWatchSurfaceView = { state: "loading" };

const errorView: RecordingWatchSurfaceView = {
  state: "error",
  title: "Sprint demo",
  errorMessage: "Couldn’t open this recording.",
};

const open = ref(true);
</script>

<template>
  <Story as-child name="Ready">
    <RecordingWatchDialog v-model:open="open" :view="readyView" />
  </Story>
  <Story as-child name="Loading">
    <RecordingWatchDialog :open="true" :view="loadingView" />
  </Story>
  <Story as-child name="Error">
    <RecordingWatchDialog :open="true" :view="errorView" />
  </Story>
</template>
