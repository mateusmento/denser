<script setup lang="ts">
import { Switch } from "@denser/design-system";
import { computed } from "vue";

export type MeetingCaptureTogglesView = {
  recordSession: boolean;
  transcribe: boolean;
  generateNotes: boolean;
  disabled?: boolean;
};

const props = defineProps<{
  view: MeetingCaptureTogglesView;
}>();

const emit = defineEmits<{
  update: [patch: Partial<Omit<MeetingCaptureTogglesView, "disabled">>];
}>();

const recordSession = computed(() => props.view.recordSession);
const transcribe = computed(() => props.view.transcribe);
const generateNotes = computed(() => props.view.generateNotes);

function onToggle(
  key: "recordSession" | "transcribe" | "generateNotes",
  value: boolean,
) {
  if (props.view.disabled) return;
  emit("update", { [key]: value });
}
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
        :model-value="recordSession"
        aria-label="Record session"
        @update:model-value="onToggle('recordSession', $event)"
      />
    </label>
    <label class="flex items-center justify-between gap-3 text-sm">
      <span>Transcribe</span>
      <Switch
        :model-value="transcribe"
        aria-label="Transcribe after meeting"
        @update:model-value="onToggle('transcribe', $event)"
      />
    </label>
    <label class="flex items-center justify-between gap-3 text-sm">
      <span>Generate notes</span>
      <Switch
        :model-value="generateNotes"
        aria-label="Generate notes after transcription"
        @update:model-value="onToggle('generateNotes', $event)"
      />
    </label>
    <p class="text-xs text-muted-foreground">Notes require transcription.</p>
  </fieldset>
</template>
