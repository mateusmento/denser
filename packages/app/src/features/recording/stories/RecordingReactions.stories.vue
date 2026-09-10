<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import RecordingReactions from "../presentationals/RecordingReactions.vue";

const { Story } = defineMeta({
  title: "features/recording/RecordingReactions",
  component: RecordingReactions,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});
</script>

<template>
  <Story
    as-child
    name="Empty"
    :args="{
      reactions: [],
    }"
  >
    <RecordingReactions :reactions="[]" />
  </Story>

  <Story
    as-child
    name="WithAggregates"
    :args="{
      reactions: [
        { emoji: '👍', count: 3, mine: true },
        { emoji: '🎉', count: 1, mine: false },
      ],
    }"
  >
    <RecordingReactions
      :reactions="[
        { emoji: '👍', count: 3, mine: true },
        { emoji: '🎉', count: 1, mine: false },
      ]"
    />
  </Story>
</template>
