<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import { ref } from "vue";
import type { MeetingJoinPolicy } from "@denser/contracts";
import MeetingJoinPolicyControl from "../presentationals/MeetingJoinPolicyControl.vue";

const { Story } = defineMeta({
  title: "features/meeting/MeetingJoinPolicyControl",
  component: MeetingJoinPolicyControl,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});

const view = ref({
  joinPolicy: "knock" as MeetingJoinPolicy,
});
</script>

<template>
  <Story as-child name="Defaults">
    <div class="w-80">
      <MeetingJoinPolicyControl
        :view="view"
        @update="view = { ...view, ...$event }"
      />
    </div>
  </Story>
</template>
