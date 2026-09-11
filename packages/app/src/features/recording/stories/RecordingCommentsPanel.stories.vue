<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import { ref } from "vue";
import type { RecordingCommentsPanelView } from "../types";
import RecordingCommentsPanel from "../presentationals/RecordingCommentsPanel.vue";

const { Story } = defineMeta({
  title: "features/recording/RecordingCommentsPanel",
  component: RecordingCommentsPanel,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});

const emptyView: RecordingCommentsPanelView = {
  state: "ready",
  comments: [],
  draft: "",
  canCompose: true,
  canPost: false,
  posting: false,
  stampAtPlayhead: true,
  playheadLabel: "0:00",
};

const filledView: RecordingCommentsPanelView = {
  state: "ready",
  comments: [
    {
      id: "1",
      authorName: "Alice",
      displayContent: "Looks good — ship it.",
      createdAt: "2026-09-10T12:00:00.000Z",
      timeOffsetMs: 15_000,
    },
    {
      id: "2",
      authorName: "Bob",
      displayContent: "Nice capture of the demo flow.",
      createdAt: "2026-09-10T12:05:00.000Z",
      timeOffsetMs: null,
    },
  ],
  draft: "Thanks!",
  canCompose: true,
  canPost: true,
  posting: false,
  stampAtPlayhead: true,
  playheadLabel: "0:42",
};

const readOnlyPublicView: RecordingCommentsPanelView = {
  state: "ready",
  comments: [
    {
      id: "1",
      authorName: "Alice",
      displayContent: "Looks good — ship it.",
      createdAt: "2026-09-10T12:00:00.000Z",
      timeOffsetMs: 8_000,
    },
  ],
  draft: "",
  canCompose: false,
  canPost: false,
  posting: false,
  stampAtPlayhead: false,
  signInHref: "/sign-in?redirect=%2Fshare%2Fdemo-token",
};

const draft = ref("Thanks!");
const stamp = ref(true);
</script>

<template>
  <Story as-child name="Empty">
    <div class="w-80">
      <RecordingCommentsPanel :view="emptyView" :draft="''" />
    </div>
  </Story>

  <Story as-child name="Filled">
    <div class="w-80">
      <RecordingCommentsPanel
        v-model:draft="draft"
        v-model:stamp-at-playhead="stamp"
        :view="filledView"
      />
    </div>
  </Story>

  <Story as-child name="Loading">
    <div class="w-80">
      <RecordingCommentsPanel
        :draft="''"
        :view="{ ...emptyView, state: 'loading' }"
      />
    </div>
  </Story>

  <Story as-child name="AnonymousReadOnly">
    <div class="w-80">
      <RecordingCommentsPanel :draft="''" :view="readOnlyPublicView" />
    </div>
  </Story>
</template>
