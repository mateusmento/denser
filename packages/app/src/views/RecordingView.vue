<script setup lang="ts">
import type { ArtifactId } from "@denser/contracts";
import RecordingContainer from "@/features/recording/containers/RecordingContainer.vue";

defineProps<{
  recordingId: ArtifactId;
}>();
</script>

<template>
  <RecordingContainer />
</template>
