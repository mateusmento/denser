<script setup lang="ts">
import { RichTextPreview } from "@/modules/rich-text";
import { Bubble, BubbleContent, Button, MessageFooter } from "@denser/design-system";
import type { ConversationMessageView } from "../types";
import type { SpaceMoveNode } from "@/modules/spaces/lib/space-move-menu";
import type { SpaceId } from "@denser/contracts";
import ConversationQuotePreview from "./ConversationQuotePreview.vue";
import MessageAttachmentList from "./MessageAttachmentList.vue";
import MessageContextMenu from "./MessageContextMenu.vue";
import MessageHoverMenu from "./MessageHoverMenu.vue";
import MessagePollEmbed from "./MessagePollEmbed.vue";

withDefaults(
  defineProps<{
    message: ConversationMessageView;
    /** Channel stream: reply count + open-thread actions. Off inside an open thread. */
    threadActions?: boolean;
    /** Hover menu collision boundary (e.g. timeline scroller viewport). */
    collisionBoundary?: HTMLElement | (HTMLElement | null)[] | null;
    librarySpaces?: readonly SpaceMoveNode[];
  }>(),
  { threadActions: true, collisionBoundary: undefined, librarySpaces: undefined },
);

const emit = defineEmits<{
  react: [emoji: string];
  thread: [];
  copyLink: [];
  bookmark: [];
  forward: [];
  quote: [];
  jumpQuote: [quotedMessageId: string];
  edit: [];
  delete: [];
  vote: [optionId: string];
  saveToLibrary: [
    payload: { recordingId: string; version: number; spaceId?: SpaceId | null },
  ];
  exploreLibrarySpace: [spaceId: string];
  openRecording: [recordingId: string];
}>();
</script>

<template>
  <div data-slot="conversation-message" class="flex min-w-0 flex-col gap-1.5">
    <ConversationQuotePreview
      v-if="message.quoted"
      :quoted="message.quoted"
      @activate="emit('jumpQuote', message.quoted.id)"
    />
    <MessageContextMenu
      :message="message"
      :thread-actions="threadActions"
      @react="emit('react', $event)"
      @thread="emit('thread')"
      @copy-link="emit('copyLink')"
      @bookmark="emit('bookmark')"
      @forward="emit('forward')"
      @quote="emit('quote')"
      @edit="emit('edit')"
      @delete="emit('delete')"
    >
      <MessageHoverMenu
        :message="message"
        :thread-actions="threadActions"
        :collision-boundary="collisionBoundary"
        @react="emit('react', $event)"
        @thread="emit('thread')"
        @quote="emit('quote')"
        @edit="emit('edit')"
        @delete="emit('delete')"
      >
        <template #default="{ highlighted }">
          <div class="flex w-fit max-w-full min-w-0 flex-col gap-1.5">
            <Bubble variant="ghost">
              <BubbleContent :data-highlighted="highlighted ? '' : undefined">
                <RichTextPreview :doc="message.body" class="w-fit" />
              </BubbleContent>
            </Bubble>
            <p
              v-if="message.scheduledCaption"
              class="text-[11px] text-muted-foreground"
            >
              {{ message.scheduledCaption }}
            </p>
            <MessageAttachmentList
              v-if="message.attachments?.length"
              :attachments="message.attachments"
              :library-spaces="librarySpaces"
              @save-to-library="emit('saveToLibrary', $event)"
              @explore-library-space="emit('exploreLibrarySpace', $event)"
              @open-recording="emit('openRecording', $event)"
            />
            <MessagePollEmbed
              v-if="message.poll"
              :poll="message.poll"
              @vote="emit('vote', $event)"
            />
          </div>
        </template>
      </MessageHoverMenu>
    </MessageContextMenu>

    <MessageFooter
      v-if="message.reactions.length || (threadActions && message.replyCount)"
      class="gap-1"
    >
      <Button
        v-for="reaction in message.reactions"
        :key="reaction.emoji"
        size="xs"
        :variant="reaction.mine ? 'secondary' : 'ghost'"
        @click="emit('react', reaction.emoji)"
      >
        {{ reaction.emoji }} {{ reaction.count }}
      </Button>
      <Button
        v-if="threadActions && message.replyCount"
        size="xs"
        variant="ghost"
        @click="emit('thread')"
      >
        {{ message.replyCount }} {{ message.replyCount === 1 ? "reply" : "replies" }}
      </Button>
    </MessageFooter>
  </div>
</template>
