<script setup lang="ts">
import { Button, ScrollArea, Skeleton, cn } from "@denser/design-system";
import type { RecordingTranscriptPanelView } from "../types";

const props = withDefaults(
  defineProps<{
    view: RecordingTranscriptPanelView;
    /** Index of the cue matching the current playhead; highlight when ready. */
    activeSegmentIndex?: number | null;
  }>(),
  {
    activeSegmentIndex: null,
  },
);

const emit = defineEmits<{
  request: [];
  regenerate: [];
  retry: [];
  seek: [seconds: number];
}>();

function formatCueTime(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(total / 60);
  const secs = total % 60;
  return `${minutes}:${String(secs).padStart(2, "0")}`;
}

function onCueClick(start: number) {
  emit("seek", start);
}
</script>

<template>
  <div class="flex min-h-0 flex-col gap-3" data-slot="recording-transcript-panel">
    <h2 class="text-sm font-medium">Transcript</h2>

    <div v-if="view.state === 'loading'" class="space-y-2" data-slot="recording-transcript-loading">
      <Skeleton class="h-4 w-3/4" />
      <Skeleton class="h-4 w-1/2" />
      <Skeleton class="h-4 w-2/3" />
    </div>

    <div v-else-if="view.state === 'error'" class="space-y-2" data-slot="recording-transcript-error">
      <p class="text-sm text-muted-foreground">
        {{ view.errorMessage ?? "Couldn’t load transcript." }}
      </p>
      <Button variant="outline" size="sm" class="w-fit" @click="emit('retry')">
        Retry
      </Button>
    </div>

    <div v-else-if="view.state === 'none'" class="space-y-2" data-slot="recording-transcript-none">
      <p class="text-sm text-muted-foreground">
        No transcript yet. Request one when you’re ready.
      </p>
      <Button
        v-if="view.canRequest"
        size="sm"
        class="w-fit"
        :disabled="view.requesting"
        @click="emit('request')"
      >
        {{ view.requesting ? "Requesting…" : "Request transcript" }}
      </Button>
    </div>

    <div
      v-else-if="view.state === 'pending'"
      class="space-y-2"
      data-slot="recording-transcript-pending"
    >
      <p class="text-sm text-muted-foreground">Transcribing… this may take a moment.</p>
      <Skeleton class="h-4 w-2/3" />
      <Skeleton class="h-4 w-1/2" />
    </div>

    <div
      v-else-if="view.state === 'failed'"
      class="space-y-2"
      data-slot="recording-transcript-failed"
    >
      <p class="text-sm text-muted-foreground">
        {{ view.errorMessage ?? "Transcription failed." }}
      </p>
      <Button
        v-if="view.canRequest"
        variant="outline"
        size="sm"
        class="w-fit"
        :disabled="view.requesting"
        @click="emit('request')"
      >
        {{ view.requesting ? "Retrying…" : "Retry transcription" }}
      </Button>
    </div>

    <div
      v-else-if="view.state === 'ready'"
      class="flex min-h-0 flex-col gap-2"
      data-slot="recording-transcript-ready"
    >
      <div class="flex items-center justify-between gap-2">
        <p class="text-sm text-muted-foreground">Transcript ready.</p>
        <Button
          v-if="view.canRequest"
          variant="outline"
          size="sm"
          class="w-fit"
          :disabled="view.requesting"
          @click="emit('regenerate')"
        >
          {{ view.requesting ? "Regenerating…" : "Regenerate" }}
        </Button>
      </div>
      <ScrollArea class="h-48 min-h-0" data-slot="recording-transcript-list">
        <ul class="space-y-1 pe-3">
          <li v-if="view.segments.length === 0" class="text-sm text-muted-foreground">
            Transcript is ready, but there are no cues yet.
          </li>
          <li
            v-for="(segment, index) in view.segments"
            :key="segment.cueId"
            data-slot="recording-transcript-segment"
          >
            <button
              type="button"
              class="w-full rounded-md px-2 py-1.5 text-left text-sm outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              :class="
                cn(
                  props.activeSegmentIndex === index && 'bg-muted font-medium',
                )
              "
              :aria-current="props.activeSegmentIndex === index ? 'true' : undefined"
              :aria-label="`Seek to ${formatCueTime(segment.start)}`"
              @click="onCueClick(segment.start)"
            >
              <span class="text-muted-foreground tabular-nums">{{ formatCueTime(segment.start) }}</span>
              <span class="text-muted-foreground"> — </span>
              <span class="whitespace-pre-wrap">{{ segment.text }}</span>
            </button>
          </li>
        </ul>
      </ScrollArea>
    </div>
  </div>
</template>
