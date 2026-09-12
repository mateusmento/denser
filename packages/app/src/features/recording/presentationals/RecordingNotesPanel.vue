<script setup lang="ts">
import { Button, Skeleton } from "@denser/design-system";
import type { RecordingNotesPanelView } from "../notes-types";

defineProps<{
  view: RecordingNotesPanelView;
}>();

const emit = defineEmits<{
  generate: [];
  regenerate: [];
  open: [];
  retry: [];
}>();
</script>

<template>
  <section class="flex min-h-0 flex-col gap-2" data-slot="recording-notes-panel">
    <h2 class="text-sm font-medium">Notes</h2>

    <div v-if="view.state === 'loading'" class="space-y-2" data-slot="recording-notes-loading">
      <Skeleton class="h-4 w-2/3" />
      <Skeleton class="h-8 w-28" />
    </div>

    <div v-else-if="view.state === 'error'" class="space-y-2">
      <p class="text-sm text-muted-foreground">
        {{ view.errorMessage ?? "Couldn’t load notes." }}
      </p>
      <Button variant="outline" size="sm" class="w-fit" @click="emit('retry')">Retry</Button>
    </div>

    <div v-else-if="view.state === 'pending'" class="space-y-2" data-slot="recording-notes-pending">
      <p class="text-sm text-muted-foreground">Generating notes…</p>
      <Skeleton class="h-4 w-1/2" />
    </div>

    <div v-else-if="view.state === 'failed'" class="space-y-2" data-slot="recording-notes-failed">
      <p class="text-sm text-muted-foreground">
        {{ view.errorMessage ?? "Notes generation failed." }}
      </p>
      <Button
        v-if="view.canGenerate"
        size="sm"
        class="w-fit"
        :disabled="view.generating"
        @click="emit('regenerate')"
      >
        {{ view.generating ? "Retrying…" : "Retry generate" }}
      </Button>
    </div>

    <div v-else-if="view.state === 'ready'" class="space-y-2" data-slot="recording-notes-ready">
      <p class="truncate text-sm text-muted-foreground">
        {{ view.title ?? "Meeting notes" }}
      </p>
      <div class="flex flex-wrap gap-2">
        <Button size="sm" class="w-fit" @click="emit('open')">Open notes</Button>
        <Button
          v-if="view.canGenerate"
          variant="outline"
          size="sm"
          class="w-fit"
          :disabled="view.generating"
          @click="emit('regenerate')"
        >
          {{ view.generating ? "Regenerating…" : "Regenerate" }}
        </Button>
      </div>
    </div>

    <div v-else class="space-y-2" data-slot="recording-notes-idle">
      <p class="text-sm text-muted-foreground">
        <template v-if="view.canGenerate">
          Generate notes from the ready transcript.
        </template>
        <template v-else> Request a transcript first, then generate notes. </template>
      </p>
      <Button
        v-if="view.canGenerate"
        size="sm"
        class="w-fit"
        :disabled="view.generating"
        @click="emit('generate')"
      >
        {{ view.generating ? "Generating…" : "Generate notes" }}
      </Button>
    </div>
  </section>
</template>
