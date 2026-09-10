<script setup lang="ts">
import { FileIcon, MusicIcon, VideoIcon } from "@lucide/vue";
import { computed } from "vue";
import { attachmentPreviewKind } from "../lib/attachment-preview-kind";

const props = defineProps<{
  name: string;
  mimeType: string;
  url: string;
}>();

const kind = computed(() => attachmentPreviewKind(props.mimeType));
</script>

<template>
  <div
    data-slot="conversation-file-tile-media"
    class="relative flex size-full items-center justify-center overflow-hidden bg-muted text-muted-foreground"
  >
    <img
      v-if="kind === 'image'"
      :src="url"
      :alt="name"
      class="size-full object-cover"
      loading="lazy"
    />
    <VideoIcon v-else-if="kind === 'video'" class="size-8" aria-hidden="true" />
    <MusicIcon v-else-if="kind === 'audio'" class="size-8" aria-hidden="true" />
    <FileIcon v-else class="size-8" aria-hidden="true" />
  </div>
</template>
