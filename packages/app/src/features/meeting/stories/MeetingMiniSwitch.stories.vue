<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import MeetingMiniSwitch from "../presentationals/MeetingMiniSwitch.vue";

const { Story } = defineMeta({
  title: "features/meeting/MeetingMiniSwitch",
  component: MeetingMiniSwitch,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});
</script>

<template>
  <Story as-child name="On">
    <MeetingMiniSwitch :on="true" />
  </Story>
  <Story as-child name="Off">
    <MeetingMiniSwitch :on="false" />
  </Story>
</template>
