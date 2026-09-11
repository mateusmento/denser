<script setup lang="ts">
import type { PublicShareResolveResponse } from "@denser/contracts";
import { defineMeta } from "sb-addon-vue-csf";
import { action } from "storybook/actions";
import PublicShareSurface from "../presentationals/PublicShareSurface.vue";
import type { PublicShareContentView } from "../types";

const { Story } = defineMeta({
  title: "features/public-share/PublicShareSurface",
  component: PublicShareSurface,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
});

const recordingContent: PublicShareContentView = {
  payload: {
    kind: "recording",
    recording: {
      id: "00000000-0000-4000-8000-000000000101",
      title: "Sprint demo",
      kind: "recording",
      version: 1,
      spaceId: null,
      rootSpaceId: null,
      createdBy: "00000000-0000-4000-8000-000000000010",
      createdAt: "2026-09-09T12:00:00.000Z",
      updatedAt: "2026-09-09T12:00:00.000Z",
      mimeType: "video/webm",
      originalFilename: "sprint-demo.webm",
      byteSize: 1_024_000,
      recordedAt: "2026-09-09T12:00:00.000Z",
      recordedBy: "00000000-0000-4000-8000-000000000010",
      url: "https://example.com/recording.webm",
      thumbnailUrl: "https://picsum.photos/seed/denser-share-rec/640/360",
      transcriptionId: null,
      transcription: { status: "none", segments: [] },
      reactions: [
        { emoji: "👍", count: 2, reactedByMe: false },
        { emoji: "🎉", count: 1, reactedByMe: false },
      ],
    },
  } as unknown as PublicShareResolveResponse,
};

const spaceContent: PublicShareContentView = {
  payload: {
    kind: "space",
    space: {
      id: "00000000-0000-4000-8000-000000000001",
      title: "Product",
      icon: "briefcase",
      parentSpaceId: null,
      rootSpaceId: null,
      visibility: "private",
      publicFacing: true,
      publicShareToken: null,
      createdBy: "00000000-0000-4000-8000-000000000010",
      showBacklog: false,
      showBoard: false,
      sprintingEnabled: false,
      sprintRole: null,
      sprintDurationWeeks: 2,
      activeSprintId: null,
      upcomingSprintId: null,
      createdAt: "2026-09-09T12:00:00.000Z",
      updatedAt: "2026-09-09T12:00:00.000Z",
    },
  } as PublicShareResolveResponse,
};
</script>

<template>
  <Story as-child name="Loading">
    <PublicShareSurface :view="{ state: 'loading' }" />
  </Story>

  <Story as-child name="NotFound">
    <PublicShareSurface
      :view="{ state: 'not_found', errorMessage: 'This link is unavailable.' }"
    />
  </Story>

  <Story as-child name="Recording">
    <PublicShareSurface
      :view="{ state: 'ready' }"
      :content="recordingContent"
      sign-in-href="/sign-in?redirect=%2Fshare%2Fdemo-token"
    />
  </Story>

  <Story as-child name="RecordingAnonymousReadOnly">
    <PublicShareSurface
      :view="{ state: 'ready' }"
      :content="recordingContent"
      sign-in-href="/sign-in?redirect=%2Fshare%2Fdemo-token"
    />
  </Story>

  <Story as-child name="Space">
    <PublicShareSurface :view="{ state: 'ready' }" :content="spaceContent" @retry="action('retry')" />
  </Story>
</template>
