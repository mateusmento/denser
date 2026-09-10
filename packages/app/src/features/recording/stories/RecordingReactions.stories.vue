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
  <Story as-child name="Empty">
    <div class="p-4">
      <RecordingReactions :reactions="[]" :can-react="true" />
    </div>
  </Story>

  <Story as-child name="WithAggregates">
    <div class="p-4">
      <RecordingReactions
        :can-react="true"
        :reactions="[
          { emoji: '👍', count: 3, mine: true },
          { emoji: '🎉', count: 1, mine: false },
        ]"
      />
    </div>
  </Story>

  <Story as-child name="AnonymousReadOnly">
    <div class="p-4">
      <RecordingReactions
        :can-react="false"
        :reactions="[
          { emoji: '👍', count: 3, mine: false },
          { emoji: '🎉', count: 1, mine: false },
        ]"
      />
    </div>
  </Story>
</template>
