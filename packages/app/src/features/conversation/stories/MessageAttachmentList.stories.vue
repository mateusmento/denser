<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import MessageAttachmentList from "../presentationals/MessageAttachmentList.vue";
import type { ConversationAttachmentView } from "../types";

const { Story } = defineMeta({
  title: "features/conversation/MessageAttachmentList",
  component: MessageAttachmentList,
  tags: ["autodocs"],
});

const attachments: ConversationAttachmentView[] = [
  {
    id: "img-1",
    name: "screenshot.png",
    mimeType: "image/png",
    url: "https://picsum.photos/seed/denser-msg/288/288",
    byteSize: 32_000,
    kind: "media",
  },
  {
    id: "vid-1",
    name: "clip.webm",
    mimeType: "video/webm",
    url: "#",
    byteSize: 900_000,
    kind: "media",
  },
  {
    id: "rec-1",
    name: "Standup",
    mimeType: "video/webm",
    url: "#",
    byteSize: 1_200_000,
    kind: "media",
    isRecording: true,
    recordingId: "rec-artifact",
    recordingVersion: 1,
    canSaveToLibrary: true,
    thumbnailUrl: "https://picsum.photos/seed/denser-msg-rec/288/288",
  },
  {
    id: "file-1",
    name: "notes.pdf",
    mimeType: "application/pdf",
    url: "#",
    byteSize: 18_000,
    kind: "file",
  },
];
</script>

<template>
  <Story as-child name="MixedStrip">
    <div class="max-w-lg p-4">
      <MessageAttachmentList :attachments="attachments" :library-spaces="[]" />
    </div>
  </Story>
</template>
