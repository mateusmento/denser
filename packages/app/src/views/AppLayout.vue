<script setup lang="ts">
import { RouterView } from "vue-router";
import WorkspaceNavContainer from "@/features/shell/containers/WorkspaceNavContainer.vue";
import SpaceTabBarContainer from "@/features/shell/containers/SpaceTabBarContainer.vue";
import AppShell from "@/features/shell/presentationals/AppShell.vue";
import {
  ArtifactPeekHost,
  useArtifactPeekHost,
  useWorkspaceRecordingCapture,
  WorkspaceRecordingCaptureHost,
} from "@/modules/workspace";

const { peekState, closePeek } = useArtifactPeekHost();
const { captureState, closeRecordingCapture } = useWorkspaceRecordingCapture();
</script>

<template>
  <AppShell>
    <template #sidebar>
      <WorkspaceNavContainer />
    </template>
    <SpaceTabBarContainer />
    <RouterView v-slot="{ Component }">
      <component :is="Component" />
    </RouterView>
    <ArtifactPeekHost v-if="peekState.open" :peek="peekState" @close="closePeek" />
    <WorkspaceRecordingCaptureHost
      v-if="captureState.open"
      :space-id="captureState.spaceId"
      @close="closeRecordingCapture"
    />
  </AppShell>
</template>
