<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import MessageRecordingTile from "../presentationals/MessageRecordingTile.vue";

const { Story } = defineMeta({
  title: "features/conversation/MessageRecordingTile",
  component: MessageRecordingTile,
  tags: ["autodocs"],
});
</script>

<template>
  <Story as-child name="DefaultBadges">
    <div class="p-4">
      <MessageRecordingTile
        name="Standup walkthrough"
        mime-type="video/webm"
        url="#"
        thumbnail-url="https://picsum.photos/seed/denser-rec-thumb/320/320"
        :reaction-count="3"
        :comment-count="1"
      />
    </div>
  </Story>
  <Story as-child name="ZeroBadges">
    <div class="p-4">
      <MessageRecordingTile name="Untitled recording" mime-type="video/webm" url="#" />
    </div>
  </Story>
</template>
