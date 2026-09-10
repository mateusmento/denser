<script setup lang="ts">
import {
  RichTextComposer,
  RichTextPreview,
  type JSONContent,
  type MentionCandidate,
  type SlashCommandItem,
} from "@/modules/rich-text";
import { computed, ref } from "vue";

const RECORDING_SLASH_ITEM: SlashCommandItem = {
  id: "recording",
  label: "Recording",
  aliases: ["video", "record", "screen"],
};

const body = defineModel<JSONContent>({ required: true });

const props = defineProps<{
  placeholder?: string;
  editable?: boolean;
  mentionItems?: readonly MentionCandidate[];
  uploadImage?: (file: File) => Promise<string>;
  /** When true, slash menu includes Recording insert. */
  allowRecordingInsert?: boolean;
}>();

const emit = defineEmits<{
  mentionSearch: [query: string];
  insertRecording: [];
}>();

const composerRef = ref<InstanceType<typeof RichTextComposer> | null>(null);

const slashExtras = computed(() =>
  props.allowRecordingInsert ? [RECORDING_SLASH_ITEM] : undefined,
);

function onSlashExtra(item: SlashCommandItem) {
  if (item.id === "recording") {
    emit("insertRecording");
  }
}

function insertRecordingEmbed(attrs: {
  recordingId: string;
  src: string;
  title?: string;
  poster?: string | null;
}) {
  composerRef.value?.insertRecordingEmbed(attrs);
}

defineExpose({ insertRecordingEmbed });
</script>

<template>
  <RichTextComposer
    v-if="editable !== false"
    ref="composerRef"
    v-model="body"
    class="min-h-48"
    :placeholder="placeholder ?? 'Start writing…'"
    :mention-items="mentionItems"
    :upload-image="uploadImage"
    :slash-extras="slashExtras"
    @mention-search="emit('mentionSearch', $event)"
    @slash-extra="onSlashExtra"
  />
  <RichTextPreview v-else :doc="body" />
</template>
