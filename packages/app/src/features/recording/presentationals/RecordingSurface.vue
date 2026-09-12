<script setup lang="ts">
import { Button, ScrollArea, Skeleton } from "@denser/design-system";
import type { VideoPlayerHandle, VideoPlayerMarker } from "@/modules/media";
import { computed, ref } from "vue";
import type { RecordingReactionView, RecordingWatchSurfaceView } from "../types";
import RecordingReactions from "./RecordingReactions.vue";
import RecordingViewShell from "./RecordingViewShell.vue";

const props = withDefaults(
  defineProps<{
    view: RecordingWatchSurfaceView;
    canReact?: boolean;
    markers?: readonly VideoPlayerMarker[];
  }>(),
  { canReact: true, markers: () => [] },
);

const emit = defineEmits<{
  retry: [];
  react: [emoji: string];
  timeupdate: [seconds: number];
}>();

const shellRef = ref<VideoPlayerHandle | null>(null);

const headline = computed(() => props.view.title ?? "Recording");
const reactions = computed(
  (): readonly RecordingReactionView[] => props.view.reactions ?? [],
);

defineExpose({
  seekTo: (seconds: number) => shellRef.value?.seekTo(seconds),
  getCurrentTime: () => shellRef.value?.getCurrentTime() ?? 0,
});
</script>

<template>
  <ScrollArea
    class="h-full min-h-0 flex-1"
    data-slot="recording-surface"
  >
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-10">
      <template v-if="view.state === 'loading'">
        <Skeleton class="h-8 w-1/2" />
        <RecordingViewShell player-loading />
      </template>

      <template v-else-if="view.state === 'error' || view.state === 'not_found'">
        <div class="space-y-3">
          <h1 class="text-2xl font-semibold tracking-tight">Recording unavailable</h1>
          <p class="text-sm text-muted-foreground">
            {{ view.errorMessage ?? "This recording could not be opened." }}
          </p>
          <Button
            v-if="view.state === 'error'"
            variant="outline"
            size="sm"
            class="w-fit"
            @click="emit('retry')"
          >
            Retry
          </Button>
        </div>
      </template>

      <RecordingViewShell
        v-else-if="view.state === 'ready' && view.url"
        ref="shellRef"
        :src="view.url"
        :label="headline"
        :markers="markers"
        @timeupdate="emit('timeupdate', $event)"
      >
        <template #header>
          <p class="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Recording
          </p>
          <h1 class="text-2xl font-semibold tracking-tight">{{ headline }}</h1>
        </template>
        <template #reactions>
          <RecordingReactions
            :reactions="reactions"
            :can-react="canReact"
            @react="emit('react', $event)"
          />
        </template>
        <template v-if="$slots.comments" #comments>
          <slot name="comments" />
        </template>
        <template v-if="$slots.notes" #notes>
          <slot name="notes" />
        </template>
        <template v-if="$slots.transcription" #transcription>
          <slot name="transcription" />
        </template>
      </RecordingViewShell>
    </div>
  </ScrollArea>
</template>
