<script setup lang="ts">
import type { ArtifactId } from "@denser/contracts";
import type { VideoPlayerHandle } from "@/modules/media";
import { useAuthSession } from "@/modules/auth/composables/useAuthSession";
import { computed, ref } from "vue";
import { useRoute } from "vue-router";
import { useRecordingCommentsSync } from "../composables/useRecordingCommentsSync";
import { useRecordingSync } from "../composables/useRecordingSync";
import { useRecordingTranscriptionSync } from "../composables/useRecordingTranscriptionSync";
import { findActiveTranscriptSegmentIndex } from "../lib/active-transcript-segment";
import { commentsToVideoPlayerMarkers } from "../lib/comments-to-markers";
import RecordingCommentsPanel from "../presentationals/RecordingCommentsPanel.vue";
import RecordingSurface from "../presentationals/RecordingSurface.vue";
import RecordingTranscriptPanel from "../presentationals/RecordingTranscriptPanel.vue";

const route = useRoute();
const { isAuthenticated } = useAuthSession();
const recordingId = computed(() => {
  const value = route.params.recordingId;
  return typeof value === "string" ? (value as ArtifactId) : null;
});

const surfaceRef = ref<VideoPlayerHandle | null>(null);
const playheadSeconds = ref(0);

const { view, reload, toggleReaction } = useRecordingSync(recordingId);
const canRequestTranscript = computed(
  () => isAuthenticated.value && view.value.state === "ready",
);
const {
  view: commentsView,
  draft: commentsDraft,
  stampAtPlayhead,
  post: postComment,
  reload: reloadComments,
} = useRecordingCommentsSync(recordingId, { playheadSeconds });
const {
  view: transcriptView,
  request: requestTranscript,
  reload: reloadTranscript,
} = useRecordingTranscriptionSync(recordingId, canRequestTranscript);

const markers = computed(() => commentsToVideoPlayerMarkers(commentsView.value.comments));

const activeSegmentIndex = computed(() =>
  findActiveTranscriptSegmentIndex(transcriptView.value.segments, playheadSeconds.value),
);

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

function onSeek(seconds: number) {
  surfaceRef.value?.seekTo(seconds);
}

function onTimeupdate(seconds: number) {
  playheadSeconds.value = seconds;
}
</script>

<template>
  <RecordingSurface
    ref="surfaceRef"
    class="h-full min-h-0 flex-1"
    :view="view"
    :markers="markers"
    @retry="reload"
    @react="onReact"
    @timeupdate="onTimeupdate"
  >
    <template v-if="view.state === 'ready'" #comments>
      <RecordingCommentsPanel
        v-model:draft="commentsDraft"
        v-model:stamp-at-playhead="stampAtPlayhead"
        :view="commentsView"
        @post="postComment()"
        @retry="reloadComments()"
        @seek="onSeek"
      />
    </template>
    <template v-if="view.state === 'ready'" #transcription>
      <RecordingTranscriptPanel
        :view="transcriptView"
        :active-segment-index="activeSegmentIndex"
        @request="requestTranscript()"
        @retry="onTranscriptRetry()"
        @seek="onSeek"
      />
    </template>
  </RecordingSurface>
</template>
