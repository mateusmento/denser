<script setup lang="ts">
import RecordingTranscriptPanel from "@/features/recording/presentationals/RecordingTranscriptPanel.vue";
import type { RecordingTranscriptPanelView } from "@/features/recording/types";
import { useAuthSession } from "@/modules/auth/composables/useAuthSession";
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { usePublicShareSync } from "../composables/usePublicShareSync";
import PublicShareSurface from "../presentationals/PublicShareSurface.vue";

const route = useRoute();
const { isAuthenticated } = useAuthSession();

const token = computed(() => {
  const value = route.params.token;
  return typeof value === "string" ? value : undefined;
});

const { view, content, reload } = usePublicShareSync(token);
const surfaceRef = ref<{ seekTo: (seconds: number) => void } | null>(null);

const signInHref = computed(() => {
  if (isAuthenticated.value) return undefined;
  const redirect = route.fullPath;
  return `/sign-in?redirect=${encodeURIComponent(redirect)}`;
});

const publicTranscriptView = computed((): RecordingTranscriptPanelView | null => {
  const payload = content.value?.payload;
  if (!payload || payload.kind !== "recording") return null;
  const transcription = payload.recording.transcription;
  if (!transcription || transcription.status === "none") return null;
  return {
    state: transcription.status,
    segments: transcription.segments,
    canRequest: false,
    requesting: false,
  };
});
</script>

<template>
  <PublicShareSurface
    ref="surfaceRef"
    :view="view"
    :content="content"
    :sign-in-href="signInHref"
    @retry="reload"
  >
    <template v-if="publicTranscriptView" #transcription>
      <RecordingTranscriptPanel
        :view="publicTranscriptView"
        @seek="surfaceRef?.seekTo($event)"
      />
    </template>
  </PublicShareSurface>
</template>
