<script setup lang="ts">
import { defineMeta } from "sb-addon-vue-csf";
import { ref } from "vue";
import MeetingCaptureToggles from "../presentationals/MeetingCaptureToggles.vue";

const { Story } = defineMeta({
  title: "features/meeting/MeetingCaptureToggles",
  component: MeetingCaptureToggles,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
});

const view = ref({
  recordSession: true,
  transcribe: true,
  generateNotes: true,
});
</script>

<template>
  <Story as-child name="Defaults">
    <div class="w-80">
      <MeetingCaptureToggles
        :view="view"
        @update="view = { ...view, ...$event }"
      />
    </div>
  </Story>
</template>
