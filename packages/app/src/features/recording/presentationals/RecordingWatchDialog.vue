<script setup lang="ts">
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Skeleton,
} from "@denser/design-system";
import { VideoPlayer } from "@/modules/media";
import { computed } from "vue";
import type { RecordingWatchSurfaceView } from "../types";

const open = defineModel<boolean>("open", { required: true });

const props = defineProps<{
  view: RecordingWatchSurfaceView;
}>();

const emit = defineEmits<{
  retry: [];
}>();

const headline = computed(() => props.view.title ?? "Recording");
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="flex max-h-[min(40rem,calc(100vh-2rem))] max-w-3xl flex-col gap-4 overflow-y-auto sm:max-w-3xl"
      data-slot="recording-watch-dialog"
    >
      <DialogHeader>
        <DialogTitle>{{ headline }}</DialogTitle>
        <DialogDescription class="sr-only">Watch recording</DialogDescription>
      </DialogHeader>

      <template v-if="view.state === 'loading'">
        <Skeleton class="aspect-video w-full rounded-xl" />
      </template>

      <template v-else-if="view.state === 'error' || view.state === 'not_found'">
        <div class="space-y-3">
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

      <VideoPlayer
        v-else-if="view.state === 'ready' && view.url"
        :src="view.url"
        :label="headline"
      />
    </DialogContent>
  </Dialog>
</template>
