<script setup lang="ts">
import { Button, Skeleton } from "@denser/design-system";
import { VideoPlayer } from "@/modules/media";
import { computed } from "vue";
import type { RecordingWatchSurfaceView } from "../types";

const props = defineProps<{
  view: RecordingWatchSurfaceView;
}>();

const emit = defineEmits<{
  retry: [];
}>();

const headline = computed(() => props.view.title ?? "Recording");
</script>

<template>
  <div
    class="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-10"
    data-slot="recording-surface"
  >
    <template v-if="view.state === 'loading'">
      <Skeleton class="h-8 w-1/2" />
      <Skeleton class="aspect-video w-full rounded-xl" />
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

    <template v-else-if="view.state === 'ready' && view.url">
      <div class="space-y-2">
        <p class="text-xs font-medium tracking-wide text-muted-foreground uppercase">Recording</p>
        <h1 class="text-2xl font-semibold tracking-tight">{{ headline }}</h1>
      </div>
      <VideoPlayer :src="view.url" :label="headline" />
    </template>
  </div>
</template>
