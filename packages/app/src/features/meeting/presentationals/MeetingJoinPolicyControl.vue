<script setup lang="ts">
import type { MeetingJoinPolicy } from "@denser/contracts";
import { Switch } from "@denser/design-system";
import { reactive, watch } from "vue";
import { isJoinPolicyKnock } from "../lib/lobby-view.js";

export type MeetingJoinPolicyControlView = {
  joinPolicy: MeetingJoinPolicy;
  disabled?: boolean;
};

const props = defineProps<{
  view: MeetingJoinPolicyControlView;
}>();

const emit = defineEmits<{
  update: [patch: { joinPolicy: MeetingJoinPolicy }];
}>();

/** Local mirror so the controlled switch doesn’t snap back before the parent PATCH settles. */
const local = reactive({
  joinPolicy: "open" as MeetingJoinPolicy,
});

watch(
  () => props.view,
  (view) => {
    local.joinPolicy = view.joinPolicy;
  },
  { immediate: true, deep: true },
);

function onToggle(value: boolean) {
  if (props.view.disabled) return;
  const joinPolicy: MeetingJoinPolicy = value ? "knock" : "open";
  local.joinPolicy = joinPolicy;
  emit("update", { joinPolicy });
}
</script>

<template>
  <fieldset
    class="space-y-3 rounded-lg border p-3"
    data-slot="meeting-join-policy-control"
    :disabled="view.disabled"
  >
    <legend class="px-1 text-sm font-medium">Join policy</legend>
    <label class="flex items-center justify-between gap-3 text-sm">
      <span>Knock to join</span>
      <Switch
        :checked="isJoinPolicyKnock(local.joinPolicy)"
        aria-label="Require guests to knock to join"
        @update:checked="onToggle($event)"
      />
    </label>
    <p class="text-xs text-muted-foreground">
      {{ local.joinPolicy === "knock" ? "Guests wait for the host to admit them." : "Anyone can join directly." }}
    </p>
  </fieldset>
</template>
