<script setup lang="ts">
import { Skeleton } from "@denser/design-system";
import { VideoPlayer, type VideoPlayerHandle, type VideoPlayerMarker } from "@/modules/media";
import { ref } from "vue";

withDefaults(
  defineProps<{
    /** Media URL when ready; omit while loading/error chrome is shown by the parent. */
    src?: string | null;
    label?: string;
    /** Show player skeleton instead of the video region. */
    playerLoading?: boolean;
    markers?: readonly VideoPlayerMarker[];
  }>(),
  {
    markers: () => [],
  },
);

const emit = defineEmits<{
  timeupdate: [seconds: number];
}>();

const playerRef = ref<VideoPlayerHandle | null>(null);

function seekTo(seconds: number) {
  playerRef.value?.seekTo(seconds);
}

function getCurrentTime() {
  return playerRef.value?.getCurrentTime() ?? 0;
}

defineExpose({
  seekTo,
  getCurrentTime,
});
</script>

<template>
  <div
    class="@container flex min-h-0 flex-col gap-4"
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
      <VideoPlayer
        v-else-if="src"
        ref="playerRef"
        :src="src"
        :label="label ?? 'Recording'"
        :markers="markers"
        @timeupdate="emit('timeupdate', $event)"
      />
      <slot v-else name="player-fallback" />
    </div>

    <!--
      Container queries (not viewport): a narrow dialog inside a wide viewport must stack.
      Two columns only when the shell itself is wide enough.
    -->
    <div
      class="grid min-h-0 grid-cols-1 gap-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(16rem,20rem)] @3xl:gap-4"
      data-slot="recording-view-shell-side"
    >
      <section
        class="min-w-0 space-y-2 border-t border-border pt-4 @3xl:border-t-0 @3xl:pt-0"
        data-slot="recording-view-shell-comments"
        aria-label="Comments"
      >
        <slot name="comments">
          <p class="text-xs text-muted-foreground">Comments coming soon</p>
        </slot>
      </section>
      <aside
        class="min-w-0 space-y-4 border-t border-border pt-4 @3xl:border-t-0 @3xl:border-l @3xl:pt-0 @3xl:pl-4"
        data-slot="recording-view-shell-side-panel"
      >
        <div
          v-if="$slots.notes"
          data-slot="recording-view-shell-notes"
          aria-label="Notes"
        >
          <slot name="notes" />
        </div>
        <div data-slot="recording-view-shell-transcription" aria-label="Transcription">
          <slot name="transcription">
            <p class="text-xs text-muted-foreground">Transcription coming soon</p>
          </slot>
        </div>
      </aside>
    </div>
  </div>
</template>
