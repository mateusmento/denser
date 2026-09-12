<script setup lang="ts">
import { Switch } from "@denser/design-system";

export type MeetingCaptureTogglesView = {
  recordSession: boolean;
  transcribe: boolean;
  generateNotes: boolean;
  disabled?: boolean;
};

defineProps<{
  view: MeetingCaptureTogglesView;
}>();

const emit = defineEmits<{
  update: [patch: Partial<Omit<MeetingCaptureTogglesView, "disabled">>];
}>();
</script>

<template>
  <fieldset
    class="space-y-3 rounded-lg border p-3"
    data-slot="meeting-capture-toggles"
    :disabled="view.disabled"
  >
    <legend class="px-1 text-sm font-medium">Capture</legend>
    <label class="flex items-center justify-between gap-3 text-sm">
      <span>Record session</span>
      <Switch
        :checked="view.recordSession"
        aria-label="Record session"
        @update:checked="emit('update', { recordSession: $event })"
      />
    </label>
    <label class="flex items-center justify-between gap-3 text-sm">
      <span>Transcribe</span>
      <Switch
        :checked="view.transcribe"
        aria-label="Transcribe after meeting"
        @update:checked="emit('update', { transcribe: $event })"
      />
    </label>
    <label class="flex items-center justify-between gap-3 text-sm">
      <span>Generate notes</span>
      <Switch
        :checked="view.generateNotes"
        aria-label="Generate notes after transcription"
        @update:checked="emit('update', { generateNotes: $event })"
      />
    </label>
    <p class="text-xs text-muted-foreground">Notes require transcription.</p>
  </fieldset>
</template>
