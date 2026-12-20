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

function onToggle(
  key: "recordSession" | "transcribe" | "generateNotes",
  value: boolean,
) {
  if (props.view.disabled) return;
  emit("update", { [key]: value });
}

const recordSession = computed({
  get: () => props.view.recordSession,
  set: (value: boolean) => onToggle("recordSession", value),
});
const transcribe = computed({
  get: () => props.view.transcribe,
  set: (value: boolean) => onToggle("transcribe", value),
});
const generateNotes = computed({
  get: () => props.view.generateNotes,
  set: (value: boolean) => onToggle("generateNotes", value),
});
</script>

<template>
  <div class="space-y-3" data-slot="meeting-capture-toggles">
    <p class="text-sm font-medium">Capture</p>
    <label class="flex items-center justify-between gap-3 text-sm">
      <span>Record session</span>
      <Switch v-model="recordSession" :disabled="view.disabled" aria-label="Record session" />
    </label>
    <label class="flex items-center justify-between gap-3 text-sm">
      <span>Transcribe</span>
      <Switch v-model="transcribe" :disabled="view.disabled" aria-label="Transcribe after meeting" />
    </label>
    <label class="flex items-center justify-between gap-3 text-sm">
      <span>Generate notes</span>
      <Switch v-model="generateNotes" :disabled="view.disabled" aria-label="Generate notes after transcription" />
    </label>
    <p class="text-xs text-muted-foreground">Notes require transcription.</p>
  </div>
</template>
