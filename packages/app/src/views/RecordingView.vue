<script setup lang="ts">
import type { ArtifactId } from "@denser/contracts";
import RecordingContainer from "@/features/recording/containers/RecordingContainer.vue";

defineProps<{
  recordingId: ArtifactId;
}>();
</script>

<template>
  <div class="flex h-full min-h-0 flex-1 flex-col">
    <RecordingContainer />
  </div>
</template>
