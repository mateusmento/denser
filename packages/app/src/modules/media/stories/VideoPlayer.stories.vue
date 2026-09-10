<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import VideoPlayer from "../presentationals/VideoPlayer.vue";
import type { VideoPlayerMarker } from "../types";

const { Story } = defineMeta({
  title: "modules/media/VideoPlayer",
  component: VideoPlayer,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
});

/** Public domain sample (Big Buck Bunny clip hosted by Google). */
const FIXTURE_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

/** Read-only timed social fixtures for marker overlay (issue 32). */
const FIXTURE_MARKERS: readonly VideoPlayerMarker[] = [
  {
    id: "c-1",
    timeOffsetMs: 15_000,
    kind: "comment",
    label: "Love the opening shot",
  },
  {
    id: "r-1",
    timeOffsetMs: 45_000,
    kind: "reaction",
    label: "👍",
  },
  {
    id: "c-2",
    timeOffsetMs: 90_000,
    kind: "comment",
    label: "Cut here?",
  },
  {
    id: "r-2",
    timeOffsetMs: 150_000,
    kind: "reaction",
    label: "🔥",
  },
];
</script>

<template>
  <Story as-child name="Default">
    <div class="w-[min(100vw-2rem,40rem)]">
      <VideoPlayer :src="FIXTURE_URL" label="Big Buck Bunny" />
    </div>
  </Story>

  <Story as-child name="WithMarkers">
    <div class="w-[min(100vw-2rem,40rem)]">
      <VideoPlayer
        :src="FIXTURE_URL"
        label="Big Buck Bunny with markers"
        :markers="FIXTURE_MARKERS"
      />
    </div>
  </Story>
</template>
