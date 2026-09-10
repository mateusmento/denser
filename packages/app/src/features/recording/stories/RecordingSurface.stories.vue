<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import { action } from "storybook/actions";
import RecordingSurface from "../presentationals/RecordingSurface.vue";
import type { RecordingWatchSurfaceView } from "../types";

const { Story } = defineMeta({
  title: "features/recording/RecordingSurface",
  component: RecordingSurface,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
});

const FIXTURE_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

const readyView: RecordingWatchSurfaceView = {
  state: "ready",
  title: "Sprint demo",
  url: FIXTURE_URL,
  reactions: [
    { emoji: "👍", count: 2, mine: true },
    { emoji: "🎉", count: 1, mine: false },
  ],
};

const loadingView: RecordingWatchSurfaceView = { state: "loading" };

const errorView: RecordingWatchSurfaceView = {
  state: "error",
  errorMessage: "Couldn’t open this recording.",
};
</script>

<template>
  <Story as-child name="Ready">
    <RecordingSurface :view="readyView" @retry="action('retry')" />
  </Story>
  <Story as-child name="Loading">
    <RecordingSurface :view="loadingView" />
  </Story>
  <Story as-child name="Error">
    <RecordingSurface :view="errorView" @retry="action('retry')" />
  </Story>
</template>
