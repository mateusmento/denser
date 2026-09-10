<script setup lang="ts">
import { cn } from "@denser/design-system";
import { MessageCircleIcon, SmileIcon } from "@lucide/vue";
import ConversationFileTileMedia from "./ConversationFileTileMedia.vue";

withDefaults(
  defineProps<{
    name: string;
    mimeType: string;
    url: string;
    thumbnailUrl?: string | null;
    reactionCount?: number;
    commentCount?: number;
  }>(),
  {
    thumbnailUrl: null,
    reactionCount: 0,
    commentCount: 0,
  },
);

const emit = defineEmits<{
  open: [];
}>();
</script>

<template>
  <div data-slot="message-recording-tile" :class="cn('group relative size-36 shrink-0')">
    <button
      type="button"
      class="relative block size-full overflow-hidden rounded-lg border border-border text-left transition-colors hover:border-ring/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      :aria-label="`Watch recording ${name}`"
      @click="emit('open')"
    >
      <ConversationFileTileMedia
        :name="name"
        :mime-type="mimeType"
        :url="url"
        :thumbnail-url="thumbnailUrl"
      />
      <span
        class="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/65 to-transparent px-2 pb-5 pt-1.5 text-[11px] font-medium text-white"
      >
        Recording
      </span>
      <span
        class="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-1 bg-gradient-to-t from-black/75 to-transparent px-2 pb-1.5 pt-6"
      >
        <span class="min-w-0 truncate text-[11px] font-medium text-white">{{ name }}</span>
        <span class="flex shrink-0 items-center gap-1.5 text-[10px] font-medium text-white/90">
          <span class="inline-flex items-center gap-0.5" :aria-label="`${reactionCount} reactions`">
            <SmileIcon class="size-3" aria-hidden="true" />
            {{ reactionCount }}
          </span>
          <span class="inline-flex items-center gap-0.5" :aria-label="`${commentCount} comments`">
            <MessageCircleIcon class="size-3" aria-hidden="true" />
            {{ commentCount }}
          </span>
        </span>
      </span>
    </button>

    <div class="absolute right-1 top-1 z-10">
      <slot name="actions" />
    </div>
  </div>
</template>
