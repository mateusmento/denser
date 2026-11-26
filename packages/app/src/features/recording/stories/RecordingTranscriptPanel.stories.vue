<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import type { RecordingTranscriptPanelView } from "../types";
import RecordingTranscriptPanel from "../presentationals/RecordingTranscriptPanel.vue";

const { Story } = defineMeta({
  title: "features/recording/RecordingTranscriptPanel",
  component: RecordingTranscriptPanel,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});

const noneView: RecordingTranscriptPanelView = {
  state: "none",
  segments: [],
  canRequest: true,
  requesting: false,
};

const pendingView: RecordingTranscriptPanelView = {
  state: "pending",
  segments: [],
  canRequest: true,
  requesting: false,
};

const readyView: RecordingTranscriptPanelView = {
  state: "ready",
  segments: [
    {
      cueId: "00000000-0000-4000-8000-0000000000d1",
      start: 0,
      end: 4.2,
      text: "Welcome to the sprint demo.",
    },
    {
      cueId: "00000000-0000-4000-8000-0000000000d2",
      start: 4.2,
      end: 9.5,
      text: "We’ll walk through the recording viewer next.",
    },
    {
      cueId: "00000000-0000-4000-8000-0000000000d3",
      start: 72,
      end: 78,
      text: "That’s the full flow — questions?",
    },
  ],
  canRequest: true,
  requesting: false,
};

const readyActiveView = readyView;

const failedView: RecordingTranscriptPanelView = {
  state: "failed",
  segments: [],
  canRequest: true,
  requesting: false,
  errorMessage: "Transcription failed. You can try again.",
};

const gatedView: RecordingTranscriptPanelView = {
  state: "none",
  segments: [],
  canRequest: false,
  requesting: false,
};

const readyRegeneratingView: RecordingTranscriptPanelView = {
  state: "ready",
  segments: readyView.segments,
  canRequest: true,
  requesting: true,
};
</script>

<template>
  <Story as-child name="None">
    <div class="w-80">
      <RecordingTranscriptPanel :view="noneView" />
    </div>
  </Story>

  <Story as-child name="Pending">
    <div class="w-80">
      <RecordingTranscriptPanel :view="pendingView" />
    </div>
  </Story>

  <Story as-child name="Ready">
    <div class="w-80">
      <RecordingTranscriptPanel :view="readyView" @seek="() => undefined" />
    </div>
  </Story>

  <Story as-child name="ReadyActiveCue">
    <div class="w-80">
      <RecordingTranscriptPanel
        :view="readyActiveView"
        :active-segment-index="1"
        @seek="() => undefined"
      />
    </div>
  </Story>

  <Story as-child name="ReadyRegenerating">
    <div class="w-80">
      <RecordingTranscriptPanel :view="readyRegeneratingView" />
    </div>
  </Story>

  <Story as-child name="Failed">
    <div class="w-80">
      <RecordingTranscriptPanel :view="failedView" />
    </div>
  </Story>

  <Story as-child name="Loading">
    <div class="w-80">
      <RecordingTranscriptPanel
        :view="{ ...noneView, state: 'loading' }"
      />
    </div>
  </Story>

  <Story as-child name="Error">
    <div class="w-80">
      <RecordingTranscriptPanel
        :view="{
          ...noneView,
          state: 'error',
          errorMessage: 'Couldn’t load transcript.',
        }"
      />
    </div>
  </Story>

  <Story as-child name="RequestGated">
    <div class="w-80">
      <RecordingTranscriptPanel :view="gatedView" />
    </div>
  </Story>
</template>
