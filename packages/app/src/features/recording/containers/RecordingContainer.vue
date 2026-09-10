<script setup lang="ts">
import type { ArtifactId } from "@denser/contracts";
import { computed } from "vue";
import { useRoute } from "vue-router";
import { useRecordingCommentsSync } from "../composables/useRecordingCommentsSync";
import { useRecordingSync } from "../composables/useRecordingSync";
import RecordingCommentsPanel from "../presentationals/RecordingCommentsPanel.vue";
import RecordingSurface from "../presentationals/RecordingSurface.vue";

const route = useRoute();
const recordingId = computed(() => {
  const value = route.params.recordingId;
  return typeof value === "string" ? (value as ArtifactId) : null;
});

const { view, reload, toggleReaction } = useRecordingSync(recordingId);
const {
  view: commentsView,
  draft: commentsDraft,
  post: postComment,
  reload: reloadComments,
} = useRecordingCommentsSync(recordingId);

function onReact(emoji: string) {
  toggleReaction(emoji).catch(() => undefined);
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
  </RecordingSurface>
</template>
