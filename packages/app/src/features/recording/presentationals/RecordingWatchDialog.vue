<script setup lang="ts">
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@denser/design-system";
import { computed } from "vue";
import type { RecordingReactionView, RecordingWatchSurfaceView } from "../types";
import RecordingReactions from "./RecordingReactions.vue";
import RecordingViewShell from "./RecordingViewShell.vue";

const open = defineModel<boolean>("open", { required: true });

const props = withDefaults(
  defineProps<{
    view: RecordingWatchSurfaceView;
    canReact?: boolean;
  }>(),
  { canReact: true },
);

const emit = defineEmits<{
  retry: [];
  react: [emoji: string];
}>();

const headline = computed(() => props.view.title ?? "Recording");
const reactions = computed(
  (): readonly RecordingReactionView[] => props.view.reactions ?? [],
);
</script>

<template>
  <Dialog v-model:open="open">
    <DialogContent
      class="flex max-h-[min(48rem,calc(100vh-2rem))] max-w-5xl flex-col gap-4 overflow-y-auto sm:max-w-5xl"
      data-slot="recording-watch-dialog"
    >
      <DialogHeader>
        <DialogTitle>{{ headline }}</DialogTitle>
        <DialogDescription class="sr-only">Watch recording</DialogDescription>
      </DialogHeader>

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
        :src="view.url"
        :label="headline"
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
    </DialogContent>
  </Dialog>
</template>
