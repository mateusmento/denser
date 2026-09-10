<script setup lang="ts">
import { Button, cn } from "@denser/design-system";
import { MaximizeIcon, MinimizeIcon, PauseIcon, PlayIcon } from "@lucide/vue";
import { useEventListener, useFullscreen } from "@vueuse/core";
import { computed, ref, watch } from "vue";
import { formatMediaTime } from "../lib/format-media-time";

const props = defineProps<{
  src: string;
  poster?: string;
  label?: string;
}>();

const rootRef = ref<HTMLElement | null>(null);
const videoRef = ref<HTMLVideoElement | null>(null);
const playing = ref(false);
const currentTime = ref(0);
const duration = ref(0);
const seeking = ref(false);

const { isFullscreen, toggle: toggleFullscreen } = useFullscreen(rootRef);

const ariaLabel = computed(() => props.label ?? "Video player");
const progressMax = computed(() => (duration.value > 0 ? duration.value : 0));
const timeLabel = computed(
  () => `${formatMediaTime(currentTime.value)} / ${formatMediaTime(duration.value)}`,
);

watch(
  () => props.src,
  () => {
    playing.value = false;
    currentTime.value = 0;
    duration.value = 0;
  },
);

function syncFromVideo() {
  const video = videoRef.value;
  if (!video || seeking.value) return;
  currentTime.value = video.currentTime;
  if (Number.isFinite(video.duration)) duration.value = video.duration;
}

async function togglePlay() {
  const video = videoRef.value;
  if (!video) return;
  if (video.paused) {
    await video.play();
    playing.value = true;
    return;
  }
  video.pause();
  playing.value = false;
}

function onLoadedMetadata() {
  const video = videoRef.value;
  if (!video) return;
  duration.value = Number.isFinite(video.duration) ? video.duration : 0;
  currentTime.value = video.currentTime;
}

function onPlay() {
  playing.value = true;
}

function onPause() {
  playing.value = false;
}

function onEnded() {
  playing.value = false;
}

function onSeekInput(event: Event) {
  const video = videoRef.value;
  const target = event.target as HTMLInputElement;
  const next = Number(target.value);
  if (!video || !Number.isFinite(next)) return;
  seeking.value = true;
  currentTime.value = next;
  video.currentTime = next;
}

function onSeekChange() {
  seeking.value = false;
  syncFromVideo();
}

function seekBy(deltaSeconds: number) {
  const video = videoRef.value;
  if (!video || !Number.isFinite(duration.value)) return;
  const next = Math.min(Math.max(video.currentTime + deltaSeconds, 0), duration.value || 0);
  video.currentTime = next;
  currentTime.value = next;
}

function onKeydown(event: KeyboardEvent) {
  const root = rootRef.value;
  if (!root || !root.contains(event.target as Node)) return;

  switch (event.key) {
    case " ":
    case "k":
    case "K":
      event.preventDefault();
      togglePlay().catch(() => undefined);
      break;
    case "ArrowLeft":
      event.preventDefault();
      seekBy(-5);
      break;
    case "ArrowRight":
      event.preventDefault();
      seekBy(5);
      break;
    case "f":
    case "F":
      event.preventDefault();
      toggleFullscreen();
      break;
    default:
      break;
  }
}

useEventListener(rootRef, "keydown", onKeydown);
</script>

<template>
  <div
    ref="rootRef"
    tabindex="0"
    role="group"
    :aria-label="ariaLabel"
    data-slot="video-player"
    :class="
      cn(
        'group relative overflow-hidden rounded-xl border border-border bg-black outline-none',
        'focus-visible:ring-2 focus-visible:ring-ring',
      )
    "
  >
    <video
      ref="videoRef"
      class="aspect-video w-full"
      playsinline
      preload="metadata"
      :src="src"
      :poster="poster"
      :aria-label="ariaLabel"
      @loadedmetadata="onLoadedMetadata"
      @timeupdate="syncFromVideo"
      @durationchange="syncFromVideo"
      @play="onPlay"
      @pause="onPause"
      @ended="onEnded"
      @click="togglePlay"
    />

    <div
      data-slot="video-player-controls"
      class="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-gradient-to-t from-black/80 via-black/40 to-transparent px-3 pb-3 pt-8"
    >
      <input
        class="h-1.5 w-full cursor-pointer accent-primary"
        type="range"
        min="0"
        step="0.1"
        :max="progressMax || 0"
        :value="currentTime"
        :aria-label="`Seek ${ariaLabel}`"
        :aria-valuetext="timeLabel"
        :disabled="progressMax <= 0"
        @input="onSeekInput"
        @change="onSeekChange"
      />

      <div class="flex items-center gap-2 text-white">
        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          class="text-white hover:bg-white/15 hover:text-white"
          :aria-label="playing ? 'Pause' : 'Play'"
          @click="togglePlay"
        >
          <PauseIcon v-if="playing" class="size-4" aria-hidden="true" />
          <PlayIcon v-else class="size-4" aria-hidden="true" />
        </Button>

        <span class="min-w-0 flex-1 truncate text-xs tabular-nums text-white/90">
          {{ timeLabel }}
        </span>

        <Button
          type="button"
          size="icon-sm"
          variant="ghost"
          class="text-white hover:bg-white/15 hover:text-white"
          :aria-label="isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'"
          @click="toggleFullscreen()"
        >
          <MinimizeIcon v-if="isFullscreen" class="size-4" aria-hidden="true" />
          <MaximizeIcon v-else class="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  </div>
</template>
