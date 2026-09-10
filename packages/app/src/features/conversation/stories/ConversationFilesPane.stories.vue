<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import { ref } from "vue";
import ConversationFilesPane from "../presentationals/ConversationFilesPane.vue";
import type { ConversationFilesPaneView } from "../types";

const { Story } = defineMeta({
  title: "features/conversation/ConversationFilesPane",
  component: ConversationFilesPane,
  tags: ["autodocs"],
});

const open = ref(true);

const readyView: ConversationFilesPaneView = {
  state: "ready",
  files: [
    {
      id: "img-1",
      name: "board.png",
      mimeType: "image/png",
      url: "https://picsum.photos/seed/denser-files/320/320",
      byteSize: 48_000,
      byteSizeLabel: "47 KB",
      uploaderName: "Ada",
      createdAtLabel: "Sep 9, 2026",
      canDelete: true,
    },
    {
      id: "vid-1",
      name: "walkthrough.webm",
      mimeType: "video/webm",
      url: "#",
      byteSize: 2_400_000,
      byteSizeLabel: "2.3 MB",
      uploaderName: "Ada",
      createdAtLabel: "Sep 9, 2026",
      canDelete: false,
    },
    {
      id: "rec-1",
      name: "Standup",
      mimeType: "video/webm",
      url: "#",
      byteSize: 1_800_000,
      byteSizeLabel: "1.7 MB",
      uploaderName: "Ada",
      createdAtLabel: "Sep 9, 2026",
      canDelete: true,
      isRecording: true,
      recordingId: "recording-artifact-1",
      thumbnailUrl: "https://picsum.photos/seed/denser-files-rec/320/320",
    },
    {
      id: "pdf-1",
      name: "spec.pdf",
      mimeType: "application/pdf",
      url: "#",
      byteSize: 120_000,
      byteSizeLabel: "117 KB",
      uploaderName: "Bob",
      createdAtLabel: "Sep 8, 2026",
      canDelete: true,
    },
  ],
};

const emptyView: ConversationFilesPaneView = { state: "ready", files: [] };
const loadingView: ConversationFilesPaneView = { state: "loading", files: [] };
</script>

<template>
  <Story as-child name="ReadyGrid">
    <ConversationFilesPane v-model:open="open" :view="readyView" />
  </Story>
  <Story as-child name="Empty">
    <ConversationFilesPane v-model:open="open" :view="emptyView" />
  </Story>
  <Story as-child name="Loading">
    <ConversationFilesPane v-model:open="open" :view="loadingView" />
  </Story>
</template>
