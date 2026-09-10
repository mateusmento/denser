<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import VideoPlayer from "../presentationals/VideoPlayer.vue";

const { Story } = defineMeta({
  title: "modules/media/VideoPlayer",
  component: VideoPlayer,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
});

/** Public domain sample (Big Buck Bunny clip hosted by Google). */
const FIXTURE_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
</script>

<template>
  <Story as-child name="Default">
    <div class="w-[min(100vw-2rem,40rem)]">
      <VideoPlayer :src="FIXTURE_URL" label="Big Buck Bunny" />
    </div>
  </Story>
</template>
