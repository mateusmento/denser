<script setup lang="ts">
import type { ArtifactId } from "@denser/contracts";
import MeetingRoomContainer from "@/features/meeting/containers/MeetingRoomContainer.vue";

defineProps<{
  meetingRoomId: ArtifactId;
}>();
</script>

<template>
  <div class="flex h-full min-h-0 flex-1 flex-col">
    <MeetingRoomContainer :meeting-room-id="meetingRoomId" />
  </div>
</template>
