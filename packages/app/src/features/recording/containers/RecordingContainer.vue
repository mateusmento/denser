<script setup lang="ts">
import type { ArtifactId } from "@denser/contracts";
import type { VideoPlayerHandle } from "@/modules/media";
import { TIMED_CUE_SEEK_KEY } from "@/modules/rich-text/lib/timed-cue-seek";
import { useAuthSession } from "@/modules/auth/composables/useAuthSession";
import { computed, provide, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useRecordingCommentsSync } from "../composables/useRecordingCommentsSync";
import { useRecordingNotesSync } from "../composables/useRecordingNotesSync";
import { useRecordingSync } from "../composables/useRecordingSync";
import { useRecordingTranscriptionSync } from "../composables/useRecordingTranscriptionSync";
import { findActiveTranscriptSegmentIndex } from "../lib/active-transcript-segment";
import { commentsToVideoPlayerMarkers } from "../lib/comments-to-markers";
import RecordingCommentsPanel from "../presentationals/RecordingCommentsPanel.vue";
import RecordingNotesPanel from "../presentationals/RecordingNotesPanel.vue";
import RecordingSurface from "../presentationals/RecordingSurface.vue";
import RecordingTranscriptPanel from "../presentationals/RecordingTranscriptPanel.vue";

const route = useRoute();
const router = useRouter();
const { isAuthenticated } = useAuthSession();
const recordingId = computed(() => {
  const value = route.params.recordingId;
  return typeof value === "string" ? (value as ArtifactId) : null;
});

const surfaceRef = ref<VideoPlayerHandle | null>(null);
const playheadSeconds = ref(0);

const { view, recording, reload, toggleReaction } = useRecordingSync(recordingId);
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

const transcriptionId = computed(() => recording.value?.transcriptionId ?? null);
const transcriptReady = computed(() => transcriptView.value.state === "ready");
const {
  view: notesView,
  generate: generateNotes,
  regenerate: regenerateNotes,
  reload: reloadNotes,
} = useRecordingNotesSync(recordingId, {
  transcriptionId,
  transcriptReady,
  canGenerate: canRequestTranscript,
});

const markers = computed(() => commentsToVideoPlayerMarkers(commentsView.value.comments));

const activeSegmentIndex = computed(() =>
  findActiveTranscriptSegmentIndex(transcriptView.value.segments, playheadSeconds.value),
);

provide(TIMED_CUE_SEEK_KEY, (seconds: number) => {
  surfaceRef.value?.seekTo(seconds);
});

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

function openNotes() {
  const notesId = notesView.value.notesArtifactId;
  if (!notesId) return;
  router.push({ name: "document", params: { documentId: notesId } });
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
    <template v-if="view.state === 'ready'" #notes>
      <RecordingNotesPanel
        :view="notesView"
        @generate="generateNotes()"
        @regenerate="regenerateNotes()"
        @open="openNotes()"
        @retry="reloadNotes()"
      />
    </template>
    <template v-if="view.state === 'ready'" #transcription>
      <RecordingTranscriptPanel
        :view="transcriptView"
        :active-segment-index="activeSegmentIndex"
        @request="requestTranscript()"
        @regenerate="requestTranscript(true)"
        @retry="onTranscriptRetry()"
        @seek="onSeek"
      />
    </template>
  </RecordingSurface>
</template>
