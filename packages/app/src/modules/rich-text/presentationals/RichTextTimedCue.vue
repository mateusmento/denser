<script setup lang="ts">
import { nodeViewProps, NodeViewWrapper } from "@tiptap/vue-3";
import { computed, inject } from "vue";
import {
  isTimedCueSeekable,
  timedCueDisplayLabel,
} from "../lib/timed-cue-label";
import { TIMED_CUE_SEEK_KEY } from "../lib/timed-cue-seek";

const props = defineProps(nodeViewProps);

const seek = inject(TIMED_CUE_SEEK_KEY, null);

const label = computed(() =>
  timedCueDisplayLabel({
    label: props.node.attrs.label,
    start: props.node.attrs.start,
    cueId: props.node.attrs.cueId,
  }),
);

const seekable = computed(() => isTimedCueSeekable({ start: props.node.attrs.start }) && seek != null);

const missingCue = computed(() => !props.node.attrs.cueId);

function onActivate() {
  if (!seekable.value || !isTimedCueSeekable({ start: props.node.attrs.start })) return;
  seek?.(props.node.attrs.start);
}
</script>

<template>
  <NodeViewWrapper
    as="span"
    class="rt-timed-cue"
    data-slot="rich-text-timed-cue"
    contenteditable="false"
  >
    <button
      type="button"
      class="rt-timed-cue-btn"
      :class="{
        'rt-timed-cue-btn--seekable': seekable,
        'rt-timed-cue-btn--missing': missingCue,
      }"
      :disabled="!seekable"
      :title="
        seekable
          ? `Seek to ${label}`
          : missingCue
            ? 'Cue unavailable'
            : 'Open this note from a Recording to seek'
      "
      :aria-label="seekable ? `Seek to ${label}` : `Timed cue ${label}`"
      @click="onActivate"
    >
      {{ label }}
    </button>
  </NodeViewWrapper>
</template>
