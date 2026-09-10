<script setup lang="ts">
import { Skeleton } from "@denser/design-system";
import { VideoPlayer } from "@/modules/media";

defineProps<{
  /** Media URL when ready; omit while loading/error chrome is shown by the parent. */
  src?: string | null;
  label?: string;
  /** Show player skeleton instead of the video region. */
  playerLoading?: boolean;
}>();
</script>

<template>
  <div
    class="flex min-h-0 flex-col gap-4"
    data-slot="recording-view-shell"
  >
    <div v-if="$slots.header" class="shrink-0 space-y-2">
      <slot name="header" />
    </div>

    <div
      v-if="$slots.reactions"
      class="flex shrink-0 flex-wrap items-center gap-2"
      data-slot="recording-view-shell-reactions"
    >
      <slot name="reactions" />
    </div>

    <div class="min-w-0 shrink-0" data-slot="recording-view-shell-player">
      <Skeleton v-if="playerLoading" class="aspect-video w-full rounded-xl" />
      <VideoPlayer v-else-if="src" :src="src" :label="label ?? 'Recording'" />
      <slot v-else name="player-fallback" />
    </div>

    <div
      class="grid min-h-0 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)]"
      data-slot="recording-view-shell-side"
    >
      <section
        class="min-h-0 space-y-2"
        data-slot="recording-view-shell-comments"
        aria-label="Comments"
      >
        <slot name="comments">
          <p class="text-xs text-muted-foreground">Comments coming soon</p>
        </slot>
      </section>
      <aside
        class="min-h-0 space-y-2"
        data-slot="recording-view-shell-transcription"
        aria-label="Transcription"
      >
        <slot name="transcription">
          <p class="text-xs text-muted-foreground">Transcription coming soon</p>
        </slot>
      </aside>
    </div>
  </div>
</template>
