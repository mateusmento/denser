<script setup lang="ts">
import { Switch } from "@denser/design-system";
import { reactive, watch } from "vue";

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

/** Local mirror so controlled switches don’t snap back before the parent PATCH settles. */
const local = reactive({
  recordSession: false,
  transcribe: false,
  generateNotes: false,
});

watch(
  () => props.view,
  (view) => {
    local.recordSession = view.recordSession;
    local.transcribe = view.transcribe;
    local.generateNotes = view.generateNotes;
  },
  { immediate: true, deep: true },
);

function onToggle(
  key: "recordSession" | "transcribe" | "generateNotes",
  value: boolean,
) {
  if (props.view.disabled) return;
  local[key] = value;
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
        :checked="local.recordSession"
        aria-label="Record session"
        @update:checked="onToggle('recordSession', $event)"
      />
    </label>
    <label class="flex items-center justify-between gap-3 text-sm">
      <span>Transcribe</span>
      <Switch
        :checked="local.transcribe"
        aria-label="Transcribe after meeting"
        @update:checked="onToggle('transcribe', $event)"
      />
    </label>
    <label class="flex items-center justify-between gap-3 text-sm">
      <span>Generate notes</span>
      <Switch
        :checked="local.generateNotes"
        aria-label="Generate notes after transcription"
        @update:checked="onToggle('generateNotes', $event)"
      />
    </label>
    <p class="text-xs text-muted-foreground">Notes require transcription.</p>
  </fieldset>
</template>
