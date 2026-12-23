<script setup lang="ts">
import { Button } from "@denser/design-system";
import { AlignLeftIcon, CircleIcon, SparklesIcon } from "@lucide/vue";
import { computed } from "vue";
import MeetingMiniSwitch from "./MeetingMiniSwitch.vue";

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

const tiles = computed(() => [
  {
    key: "recordSession" as const,
    label: "Record",
    icon: CircleIcon,
    filled: true,
    on: props.view.recordSession,
  },
  {
    key: "transcribe" as const,
    label: "Transcribe",
    icon: AlignLeftIcon,
    filled: false,
    on: props.view.transcribe,
  },
  {
    key: "generateNotes" as const,
    label: "Generate notes",
    icon: SparklesIcon,
    filled: false,
    on: props.view.generateNotes,
  },
]);
</script>

<template>
  <div class="grid grid-cols-3 gap-2" data-slot="meeting-capture-toggles">
    <Button
      v-for="tile in tiles"
      :key="tile.key"
      type="button"
      variant="outline"
      class="h-auto flex-col items-start justify-start gap-1.5 rounded-xl p-3 text-left"
      :class="tile.on && 'border-primary/40 bg-primary/5 dark:bg-primary/5 hover:bg-primary/10 hover:text-secondary-foreground dark:hover:bg-primary/10'"
      :aria-pressed="tile.on"
      :disabled="view.disabled"
      @click="onToggle(tile.key, !tile.on)"
    >
      <component
        :is="tile.icon"
        class="size-4"
        :class="tile.filled && 'fill-current'"
        aria-hidden="true"
      />
      <span class="text-xs font-medium leading-tight">{{ tile.label }}</span>
      <span class="flex w-full items-center justify-between gap-1">
        <span class="text-xs text-muted-foreground">{{ tile.on ? "On" : "Off" }}</span>
        <MeetingMiniSwitch :on="tile.on" />
      </span>
    </Button>
  </div>
</template>
