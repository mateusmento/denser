<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import { ref } from "vue";
import VideoAttachmentPlayerDialog from "../presentationals/VideoAttachmentPlayerDialog.vue";

const { Story } = defineMeta({
  title: "features/conversation/VideoAttachmentPlayerDialog",
  component: VideoAttachmentPlayerDialog,
  tags: ["autodocs"],
});

/** Public domain sample (Big Buck Bunny clip hosted by Google). */
const FIXTURE_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";

const open = ref(true);
</script>

<template>
  <Story as-child name="Open">
    <VideoAttachmentPlayerDialog
      v-model:open="open"
      :src="FIXTURE_URL"
      label="walkthrough.webm"
    />
  </Story>
</template>
