<script setup lang="ts">
import { cn } from "@denser/design-system";
import { MicOffIcon, MonitorIcon } from "@lucide/vue";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { MeetingInCallTileView } from "../incall-types";
import { participantGradient } from "../lib/tile-gradient.js";

const props = defineProps<{
  tile: MeetingInCallTileView;
  variant: "featured" | "dock" | "grid";
}>();

const emit = defineEmits<{
  select: [tileId: string];
}>();

const videoRef = ref<HTMLVideoElement | null>(null);
const gradient = computed(() => participantGradient(props.tile.name));

watch(
  () => [props.tile.videoStream, videoRef.value] as const,
  ([stream, el]) => {
    if (!el) return;
    el.srcObject = stream ?? null;
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (videoRef.value) videoRef.value.srcObject = null;
});
</script>

<template>
  <button
    type="button"
    :style="{ background: gradient }"
    :class="
      cn(
        'relative flex overflow-hidden rounded-2xl text-left',
        variant === 'featured' && 'aspect-video w-full',
        variant === 'dock' && 'aspect-video w-36 shrink-0',
        variant === 'grid' && 'aspect-video w-full',
        tile.speaking && 'ring-2 ring-primary',
        tile.pinned && 'ring-1 ring-white/60',
      )
    "
    data-slot="meeting-tile"
    :aria-label="`${tile.name}${tile.pinned ? ', pinned' : ''}`"
    @click="emit('select', tile.id)"
  >
    <video
      v-if="tile.videoStream && tile.cameraOn"
      ref="videoRef"
      class="size-full object-cover"
      autoplay
      playsinline
      muted
    />
    <div
      v-else
      class="flex size-full items-center justify-center text-2xl font-semibold text-white/90"
    >
      {{ tile.name.slice(0, 1).toUpperCase() }}
    </div>

    <div
      class="pointer-events-none absolute inset-x-0 bottom-0 flex items-center gap-1 bg-gradient-to-t from-black/60 to-transparent px-2 py-1.5 text-xs text-white"
    >
      <span class="truncate font-medium">{{ tile.name }}</span>
      <span v-if="tile.isLocal" class="opacity-80">(you)</span>
      <MicOffIcon v-if="!tile.micOn" class="ml-auto size-3.5 shrink-0 opacity-90" aria-hidden="true" />
      <MonitorIcon
        v-if="tile.screenSharing"
        class="size-3.5 shrink-0 opacity-90"
        :class="tile.micOn ? 'ml-auto' : undefined"
        aria-hidden="true"
      />
    </div>
  </button>
</template>
