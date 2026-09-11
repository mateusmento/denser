<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import RecordingReactions from "../presentationals/RecordingReactions.vue";
import RecordingViewShell from "../presentationals/RecordingViewShell.vue";

const { Story } = defineMeta({
  title: "features/recording/RecordingViewShell",
  component: RecordingViewShell,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});

const FIXTURE_URL =
  "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4";
</script>

<template>
  <Story as-child name="EmptySlots">
    <div class="w-[min(100vw-2rem,56rem)]">
      <RecordingViewShell :src="FIXTURE_URL" label="Sprint demo">
        <template #header>
          <p class="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Recording
          </p>
          <h1 class="text-xl font-semibold tracking-tight">Sprint demo</h1>
        </template>
      </RecordingViewShell>
    </div>
  </Story>

  <Story as-child name="FilledSlots">
    <div class="w-[min(100vw-2rem,56rem)]">
      <RecordingViewShell :src="FIXTURE_URL" label="Sprint demo">
        <template #header>
          <h1 class="text-xl font-semibold tracking-tight">Sprint demo</h1>
        </template>
        <template #reactions>
          <RecordingReactions
            :reactions="[
              { emoji: '👍', count: 3, mine: true },
              { emoji: '🎉', count: 1, mine: false },
            ]"
          />
        </template>
        <template #comments>
          <h2 class="text-sm font-medium">Comments</h2>
          <p class="text-sm text-muted-foreground">Looks good — ship it.</p>
        </template>
        <template #transcription>
          <h2 class="text-sm font-medium">Transcript</h2>
          <p class="text-sm text-muted-foreground">0:12 — Welcome to the demo…</p>
        </template>
      </RecordingViewShell>
    </div>
  </Story>

  <Story as-child name="NarrowStacked">
    <div class="w-[22rem]">
      <RecordingViewShell :src="FIXTURE_URL" label="Sprint demo">
        <template #header>
          <h1 class="text-xl font-semibold tracking-tight">Sprint demo</h1>
        </template>
        <template #reactions>
          <RecordingReactions
            :reactions="[{ emoji: '👍', count: 1, mine: true }]"
          />
        </template>
        <template #comments>
          <h2 class="text-sm font-medium">Comments</h2>
          <p class="text-sm text-muted-foreground">Looks good — ship it.</p>
        </template>
        <template #transcription>
          <h2 class="text-sm font-medium">Transcript</h2>
          <p class="text-sm text-muted-foreground">No transcript yet.</p>
        </template>
      </RecordingViewShell>
    </div>
  </Story>

  <Story as-child name="Loading">
    <div class="w-[min(100vw-2rem,56rem)]">
      <RecordingViewShell player-loading>
        <template #header>
          <h1 class="text-xl font-semibold tracking-tight">Loading…</h1>
        </template>
      </RecordingViewShell>
    </div>
  </Story>
</template>
