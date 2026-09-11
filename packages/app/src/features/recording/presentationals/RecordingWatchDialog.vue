<script setup lang="ts">
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  ScrollArea,
} from "@denser/design-system";
import type { VideoPlayerHandle, VideoPlayerMarker } from "@/modules/media";
import { computed, ref } from "vue";
import type { RecordingReactionView, RecordingWatchSurfaceView } from "../types";
import RecordingReactions from "./RecordingReactions.vue";
import RecordingViewShell from "./RecordingViewShell.vue";

const open = defineModel<boolean>("open", { required: true });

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
  <Dialog v-model:open="open">
    <DialogContent
      class="flex h-[min(48rem,calc(100vh-2rem))] max-w-5xl flex-col gap-4 overflow-hidden sm:max-w-5xl"
      data-slot="recording-watch-dialog"
    >
      <DialogHeader class="shrink-0 pe-8">
        <DialogTitle>{{ headline }}</DialogTitle>
        <DialogDescription class="sr-only">Watch recording</DialogDescription>
      </DialogHeader>

      <ScrollArea class="min-h-0 flex-1" data-slot="recording-watch-dialog-scroll">
        <div class="pr-3 pb-1">
          <RecordingViewShell v-if="view.state === 'loading'" player-loading />

          <div v-else-if="view.state === 'error' || view.state === 'not_found'" class="space-y-3">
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

          <RecordingViewShell
            v-else-if="view.state === 'ready' && view.url"
            ref="shellRef"
            :src="view.url"
            :label="headline"
            :markers="markers"
            @timeupdate="emit('timeupdate', $event)"
          >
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
            <template v-if="$slots.transcription" #transcription>
              <slot name="transcription" />
            </template>
          </RecordingViewShell>
        </div>
      </ScrollArea>
    </DialogContent>
  </Dialog>
</template>
