<script setup lang="ts">
import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  Skeleton,
} from "@denser/design-system";
import { Trash2Icon } from "@lucide/vue";
import { ref } from "vue";
import { attachmentPreviewKind } from "../lib/attachment-preview-kind";
import type { ConversationFileRowView, ConversationFilesPaneView } from "../types";
import ConversationFileTileMedia from "./ConversationFileTileMedia.vue";
import VideoAttachmentPlayerDialog from "./VideoAttachmentPlayerDialog.vue";

defineProps<{
  view: ConversationFilesPaneView;
  deletingId?: string | null;
}>();

const open = defineModel<boolean>("open", { required: true });

const emit = defineEmits<{
  retry: [];
  delete: [fileId: string];
  openRecording: [recordingId: string];
}>();

type VideoPlayback = { src: string; label: string };

const videoPlayerOpen = ref(false);
const videoPlayback = ref<VideoPlayback | null>(null);

function isVideoFile(file: ConversationFileRowView): boolean {
  return attachmentPreviewKind(file.mimeType) === "video";
}

function openVideoFile(file: ConversationFileRowView) {
  videoPlayback.value = { src: file.url, label: file.name };
  videoPlayerOpen.value = true;
}
</script>

<template>
  <Sheet v-model:open="open">
    <SheetContent
      side="right"
      class="flex w-full flex-col sm:max-w-md"
      data-slot="conversation-files-pane"
    >
      <SheetHeader>
        <SheetTitle>Files</SheetTitle>
        <SheetDescription>Files shared in this conversation.</SheetDescription>
      </SheetHeader>

      <div class="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto py-4">
        <template v-if="view.state === 'loading'">
          <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Skeleton v-for="index in 6" :key="index" class="aspect-square w-full rounded-lg" />
          </div>
        </template>

        <template v-else-if="view.state === 'error'">
          <p class="text-sm text-destructive">{{ view.errorMessage }}</p>
          <Button variant="outline" size="sm" class="w-fit" @click="emit('retry')">Retry</Button>
        </template>

        <p
          v-else-if="!view.files.length"
          class="rounded-lg border border-dashed border-border px-4 py-10 text-center text-sm text-muted-foreground"
        >
          No files shared yet.
        </p>

        <ul v-else class="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <li v-for="file in view.files" :key="file.id" class="group relative min-w-0">
            <button
              v-if="file.isRecording && file.recordingId"
              type="button"
              class="flex w-full flex-col gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              :aria-label="`Open recording ${file.name}`"
              @click="emit('openRecording', file.recordingId)"
            >
              <div
                class="relative aspect-square w-full overflow-hidden rounded-lg border border-border transition-colors group-hover:border-ring/40"
              >
                <ConversationFileTileMedia
                  :name="file.name"
                  :mime-type="file.mimeType"
                  :url="file.url"
                  :thumbnail-url="file.thumbnailUrl"
                />
                <span
                  class="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/60 to-transparent px-2 pb-4 pt-1.5 text-[11px] font-medium text-white"
                >
                  Recording
                </span>
              </div>
              <span class="min-w-0 px-0.5">
                <span class="block truncate text-xs font-medium text-foreground">{{ file.name }}</span>
                <span class="block truncate text-[11px] text-muted-foreground">
                  {{ file.uploaderName }} · {{ file.byteSizeLabel }}
                </span>
              </span>
            </button>
            <button
              v-else-if="isVideoFile(file)"
              type="button"
              class="flex w-full flex-col gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              :aria-label="`Play ${file.name}`"
              @click="openVideoFile(file)"
            >
              <div
                class="aspect-square w-full overflow-hidden rounded-lg border border-border transition-colors group-hover:border-ring/40"
              >
                <ConversationFileTileMedia
                  :name="file.name"
                  :mime-type="file.mimeType"
                  :url="file.url"
                />
              </div>
              <span class="min-w-0 px-0.5">
                <span class="block truncate text-xs font-medium text-foreground">{{ file.name }}</span>
                <span class="block truncate text-[11px] text-muted-foreground">
                  {{ file.uploaderName }} · {{ file.byteSizeLabel }}
                </span>
              </span>
            </button>
            <a
              v-else
              :href="file.url"
              target="_blank"
              rel="noopener noreferrer"
              class="flex flex-col gap-1.5 no-underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
              :aria-label="`Open ${file.name}`"
            >
              <div
                class="aspect-square w-full overflow-hidden rounded-lg border border-border transition-colors group-hover:border-ring/40"
              >
                <ConversationFileTileMedia
                  :name="file.name"
                  :mime-type="file.mimeType"
                  :url="file.url"
                />
              </div>
              <span class="min-w-0 px-0.5">
                <span class="block truncate text-xs font-medium text-foreground">{{ file.name }}</span>
                <span class="block truncate text-[11px] text-muted-foreground">
                  {{ file.uploaderName }} · {{ file.byteSizeLabel }}
                </span>
              </span>
            </a>
            <Button
              v-if="file.canDelete"
              variant="secondary"
              size="icon"
              class="absolute right-1 top-1 size-7 opacity-0 shadow-sm transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
              :disabled="deletingId === file.id"
              :aria-label="`Delete ${file.name}`"
              @click="emit('delete', file.id)"
            >
              <Trash2Icon class="size-3.5" />
            </Button>
          </li>
        </ul>
      </div>
    </SheetContent>
  </Sheet>

  <VideoAttachmentPlayerDialog
    v-if="videoPlayback"
    v-model:open="videoPlayerOpen"
    :src="videoPlayback.src"
    :label="videoPlayback.label"
  />
</template>
