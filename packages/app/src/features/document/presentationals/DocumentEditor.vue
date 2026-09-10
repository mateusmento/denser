<script setup lang="ts">
import { Button, Skeleton } from "@denser/design-system";
import { ref } from "vue";
import type { DocumentDraftView, DocumentEditorView } from "../types";
import DocumentComposer from "./DocumentComposer.vue";
import PermissionEmpty from "./PermissionEmpty.vue";
import TitleEditor from "./TitleEditor.vue";

const draft = defineModel<DocumentDraftView>({ required: true });

defineProps<{
  view: DocumentEditorView;
  uploadImage?: (file: File) => Promise<string>;
  allowRecordingInsert?: boolean;
}>();

const emit = defineEmits<{
  retry: [];
  mentionSearch: [query: string];
  insertRecording: [];
}>();

const composerRef = ref<InstanceType<typeof DocumentComposer> | null>(null);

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
  <div class="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-8" data-slot="document-editor">
    <template v-if="view.state === 'loading'">
      <Skeleton class="h-8 w-2/3" />
      <Skeleton class="h-24 w-full" />
    </template>

    <template v-else-if="view.state === 'error'">
      <p class="text-sm text-destructive">
        {{ view.errorMessage ?? "Couldn’t load this document." }}
      </p>
      <Button variant="outline" size="sm" class="w-fit" @click="emit('retry')"> Retry </Button>
    </template>

    <PermissionEmpty v-else-if="view.state === 'forbidden'" />

    <template v-else>
      <p v-if="view.errorMessage" class="text-sm text-destructive">
        {{ view.errorMessage }}
      </p>
      <TitleEditor
        v-model="draft.title"
        :placeholder="view.titlePlaceholder"
        :editable="view.canEdit"
      />
      <slot name="properties" />
      <DocumentComposer
        ref="composerRef"
        v-model="draft.body"
        :placeholder="view.bodyPlaceholder"
        :editable="view.canEdit"
        :mention-items="view.mentionItems"
        :upload-image="uploadImage"
        :allow-recording-insert="allowRecordingInsert"
        @mention-search="emit('mentionSearch', $event)"
        @insert-recording="emit('insertRecording')"
      />
    </template>
  </div>
</template>
