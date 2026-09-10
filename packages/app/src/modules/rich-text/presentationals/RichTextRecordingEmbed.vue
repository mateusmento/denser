<script setup lang="ts">
import { VideoPlayer } from "@/modules/media";
import { nodeViewProps, NodeViewWrapper } from "@tiptap/vue-3";
import { VideoIcon } from "@lucide/vue";
import { computed } from "vue";
import { safeImageSrc } from "../lib/urls";

const props = defineProps(nodeViewProps);

const src = computed(() => safeImageSrc(props.node.attrs.src));
const poster = computed(() => safeImageSrc(props.node.attrs.poster));
const title = computed(() => {
  const value = props.node.attrs.title;
  return typeof value === "string" && value.length > 0 ? value : "Recording";
});
</script>

<template>
  <NodeViewWrapper
    as="div"
    class="rt-recording-embed"
    data-slot="rich-text-recording-embed"
    contenteditable="false"
  >
    <VideoPlayer v-if="src" :src="src" :poster="poster ?? undefined" :label="title" />
    <div
      v-else
      class="flex aspect-video items-center justify-center gap-2 rounded-xl border border-border bg-muted text-sm text-muted-foreground"
      role="img"
      :aria-label="title"
    >
      <VideoIcon class="size-5 shrink-0" aria-hidden="true" />
      <span class="truncate">{{ title }}</span>
    </div>
  </NodeViewWrapper>
</template>
