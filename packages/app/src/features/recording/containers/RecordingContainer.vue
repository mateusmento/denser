<script setup lang="ts">
import type { ArtifactId } from "@denser/contracts";
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useRecordingCommentsSync } from "../composables/useRecordingCommentsSync";
import { useRecordingSync } from "../composables/useRecordingSync";
import { useRecordingTranscriptionSync } from "../composables/useRecordingTranscriptionSync";
import RecordingCommentsPanel from "../presentationals/RecordingCommentsPanel.vue";
import RecordingSurface from "../presentationals/RecordingSurface.vue";
import RecordingTranscriptPanel from "../presentationals/RecordingTranscriptPanel.vue";

const route = useRoute();
const recordingId = computed(() => {
  const value = route.params.recordingId;
  return typeof value === "string" ? (value as ArtifactId) : null;
});

const { view, reload, toggleReaction } = useRecordingSync(recordingId);
const canRequestTranscript = computed(() => view.value.state === "ready");
const {
  view: commentsView,
  draft: commentsDraft,
  post: postComment,
  reload: reloadComments,
} = useRecordingCommentsSync(recordingId);
const {
  view: transcriptView,
  request: requestTranscript,
  reload: reloadTranscript,
} = useRecordingTranscriptionSync(recordingId, canRequestTranscript);

function onReact(emoji: string) {
  toggleReaction(emoji).catch(() => undefined);
}

function onTranscriptRetry() {
  if (transcriptView.value.state === "failed") {
    requestTranscript();
    return;
  }
  reloadTranscript();
}
</script>

<template>
  <RecordingSurface :view="view" @retry="reload" @react="onReact">
    <template v-if="view.state === 'ready'" #comments>
      <RecordingCommentsPanel
        v-model:draft="commentsDraft"
        :view="commentsView"
        @post="postComment()"
        @retry="reloadComments()"
      />
    </template>
    <template v-if="view.state === 'ready'" #transcription>
      <RecordingTranscriptPanel
        :view="transcriptView"
        @request="requestTranscript()"
        @retry="onTranscriptRetry()"
      />
    </template>
  </RecordingSurface>
</template>
