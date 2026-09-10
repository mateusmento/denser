<script setup lang="ts">
import { computed, ref } from "vue";
import {
  Attachment,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@denser/design-system";
import { FileIcon, MoreHorizontalIcon } from "@lucide/vue";
import type { SpaceId } from "@denser/contracts";
import { RelationSpacePickerMenu } from "@/modules/spaces";
import type { SpaceMoveNode } from "@/modules/spaces/lib/space-move-menu";
import { attachmentPreviewKind } from "../lib/attachment-preview-kind";
import { formatByteSize } from "../lib/format-byte-size";
import type { ConversationAttachmentView } from "../types";
import AudioAttachmentPlayer from "./AudioAttachmentPlayer.vue";
import ConversationFileTileMedia from "./ConversationFileTileMedia.vue";
import MessageRecordingTile from "./MessageRecordingTile.vue";
import VideoAttachmentPlayerDialog from "./VideoAttachmentPlayerDialog.vue";

const props = defineProps<{
  attachments: readonly ConversationAttachmentView[];
  librarySpaces?: readonly SpaceMoveNode[];
}>();

const emit = defineEmits<{
  saveToLibrary: [
    payload: { recordingId: string; version: number; spaceId?: SpaceId | null },
  ];
  exploreLibrarySpace: [spaceId: string];
  openRecording: [recordingId: string];
}>();

const recordings = computed(() =>
  props.attachments.filter((attachment) => attachment.isRecording && attachment.kind === "media"),
);
const media = computed(() =>
  props.attachments.filter((attachment) => attachment.kind === "media" && !attachment.isRecording),
);
const audio = computed(() => props.attachments.filter((attachment) => attachment.kind === "audio"));
const files = computed(() => props.attachments.filter((attachment) => attachment.kind === "file"));

type VideoPlayback = { src: string; label: string };

const videoPlayerOpen = ref(false);
const videoPlayback = ref<VideoPlayback | null>(null);

function isVideoAttachment(attachment: ConversationAttachmentView): boolean {
  return attachmentPreviewKind(attachment.mimeType) === "video";
}

function openVideoAttachment(attachment: ConversationAttachmentView) {
  videoPlayback.value = { src: attachment.url, label: attachment.name };
  videoPlayerOpen.value = true;
}

function canSave(attachment: ConversationAttachmentView): boolean {
  return Boolean(
    attachment.canSaveToLibrary &&
      attachment.recordingId &&
      attachment.recordingVersion != null,
  );
}

function onSaveDefault(attachment: ConversationAttachmentView) {
  if (!canSave(attachment)) return;
  emit("saveToLibrary", {
    recordingId: attachment.recordingId!,
    version: attachment.recordingVersion!,
  });
}

function onSaveToSpace(attachment: ConversationAttachmentView, spaceId: SpaceId) {
  if (!canSave(attachment)) return;
  emit("saveToLibrary", {
    recordingId: attachment.recordingId!,
    version: attachment.recordingVersion!,
    spaceId,
  });
}

function onOpenRecording(attachment: ConversationAttachmentView) {
  if (attachment.recordingId) {
    emit("openRecording", attachment.recordingId);
  }
}
</script>

<template>
  <div
    v-if="attachments.length"
    data-slot="message-attachments"
    class="flex w-full min-w-0 flex-col gap-2"
  >
    <div v-if="recordings.length" class="flex flex-wrap gap-2">
      <MessageRecordingTile
        v-for="attachment in recordings"
        :key="attachment.id"
        :name="attachment.name"
        :mime-type="attachment.mimeType"
        :url="attachment.url"
        :thumbnail-url="attachment.thumbnailUrl"
        :reaction-count="attachment.reactionCount ?? 0"
        :comment-count="attachment.commentCount ?? 0"
        @open="onOpenRecording(attachment)"
      >
        <template v-if="canSave(attachment)" #actions>
          <DropdownMenu>
            <DropdownMenuTrigger as-child>
              <Button
                type="button"
                size="icon"
                variant="secondary"
                class="size-7 opacity-100 shadow-sm transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                :aria-label="`Recording actions for ${attachment.name}`"
                @click.prevent
              >
                <MoreHorizontalIcon class="size-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" class="min-w-48">
              <DropdownMenuItem @select="onSaveDefault(attachment)">
                Save to Library
              </DropdownMenuItem>
              <template v-if="librarySpaces?.length">
                <DropdownMenuSeparator />
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>Save to…</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent class="min-w-56 p-0">
                    <RelationSpacePickerMenu
                      :spaces="librarySpaces"
                      @explore="emit('exploreLibrarySpace', $event)"
                      @select="onSaveToSpace(attachment, $event)"
                    />
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
              </template>
            </DropdownMenuContent>
          </DropdownMenu>
        </template>
      </MessageRecordingTile>
    </div>

    <div v-if="media.length" class="flex flex-wrap gap-2">
      <div
        v-for="attachment in media"
        :key="attachment.id"
        class="group relative size-36 shrink-0"
      >
        <button
          v-if="isVideoAttachment(attachment)"
          type="button"
          class="relative block size-full overflow-hidden rounded-lg border border-border text-left transition-colors hover:border-ring/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          :aria-label="`Play ${attachment.name}`"
          @click="openVideoAttachment(attachment)"
        >
          <ConversationFileTileMedia
            :name="attachment.name"
            :mime-type="attachment.mimeType"
            :url="attachment.url"
          />
          <span
            class="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-2 pb-1.5 pt-6 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100"
          >
            {{ attachment.name }}
          </span>
        </button>
        <a
          v-else
          :href="attachment.url"
          target="_blank"
          rel="noopener noreferrer"
          class="relative block size-full overflow-hidden rounded-lg border border-border no-underline transition-colors hover:border-ring/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
          :aria-label="`Open ${attachment.name}`"
        >
          <ConversationFileTileMedia
            :name="attachment.name"
            :mime-type="attachment.mimeType"
            :url="attachment.url"
          />
          <span
            class="pointer-events-none absolute inset-x-0 bottom-0 truncate bg-gradient-to-t from-black/70 to-transparent px-2 pb-1.5 pt-6 text-[11px] font-medium text-white opacity-0 transition-opacity group-hover:opacity-100"
          >
            {{ attachment.name }}
          </span>
        </a>
      </div>
    </div>

    <VideoAttachmentPlayerDialog
      v-if="videoPlayback"
      v-model:open="videoPlayerOpen"
      :src="videoPlayback.src"
      :label="videoPlayback.label"
    />

    <div v-if="audio.length" class="flex w-full max-w-md flex-col gap-2">
      <AudioAttachmentPlayer
        v-for="attachment in audio"
        :key="attachment.id"
        :player-id="attachment.id"
        :cache-key="attachment.id"
        :attachment-id="attachment.id"
        :url="attachment.url"
        :name="attachment.name"
      />
    </div>

    <div v-if="files.length" class="flex w-full max-w-md flex-col gap-1.5">
      <a
        v-for="attachment in files"
        :key="attachment.id"
        :href="attachment.url"
        target="_blank"
        rel="noopener noreferrer"
        class="block w-full max-w-md no-underline"
      >
        <Attachment size="sm" orientation="horizontal" class="w-full max-w-md hover:bg-muted/50">
          <AttachmentMedia variant="icon">
            <FileIcon class="size-4" />
          </AttachmentMedia>
          <AttachmentContent class="min-w-0">
            <AttachmentTitle class="truncate">{{ attachment.name }}</AttachmentTitle>
            <AttachmentDescription>{{ formatByteSize(attachment.byteSize) }}</AttachmentDescription>
          </AttachmentContent>
        </Attachment>
      </a>
    </div>
  </div>
</template>
