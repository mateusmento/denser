<script setup lang="ts">
import type { JSONContent } from "@tiptap/core";
import { defineMeta } from "sb-addon-vue-csf";
import { provide } from "vue";
import { TIMED_CUE_SEEK_KEY } from "../lib/timed-cue-seek";
import RichTextComposer from "../presentationals/RichTextComposer.vue";
import RichTextPreview from "../presentationals/RichTextPreview.vue";

const { Story } = defineMeta({
  title: "modules/rich-text/TimedCue",
  component: RichTextPreview,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});

const notesWithCues: JSONContent = {
  type: "doc",
  content: [
    {
      type: "paragraph",
      content: [
        { type: "text", text: "Decision recorded at " },
        {
          type: "timedCue",
          attrs: {
            cueId: "00000000-0000-4000-8000-000000000001",
            start: 72,
            end: 80,
            label: "1:12",
          },
        },
        { type: "text", text: " — ship the lobby first." },
      ],
    },
    {
      type: "paragraph",
      content: [
        { type: "text", text: "Missing cue: " },
        {
          type: "timedCue",
          attrs: { cueId: null, start: null, end: null, label: null },
        },
        { type: "text", text: "." },
      ],
    },
  ],
};

provide(TIMED_CUE_SEEK_KEY, (seconds: number) => {
  console.info("[story] seek", seconds);
});
</script>

<template>
  <Story as-child name="PreviewCite">
    <div class="w-[28rem]" data-slot="timed-cue-preview">
      <RichTextPreview :doc="notesWithCues" />
    </div>
  </Story>
  <Story as-child name="ComposerSeekable">
    <div class="w-[28rem] rounded-lg border p-3" data-slot="timed-cue-composer">
      <RichTextComposer :model-value="notesWithCues" placeholder="Notes…" />
    </div>
  </Story>
</template>
