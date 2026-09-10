<script setup lang="ts">
import type { ArtifactId } from "@denser/contracts";
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useRecordingSync } from "../composables/useRecordingSync";
import RecordingSurface from "../presentationals/RecordingSurface.vue";

const route = useRoute();
const recordingId = computed(() => {
  const value = route.params.recordingId;
  return typeof value === "string" ? (value as ArtifactId) : null;
});

const { view, reload, toggleReaction } = useRecordingSync(recordingId);

function onReact(emoji: string) {
  toggleReaction(emoji).catch(() => undefined);
}
</script>

<template>
  <RecordingSurface :view="view" @retry="reload" @react="onReact" />
</template>
