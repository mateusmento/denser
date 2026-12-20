<script setup lang="ts">
import type { MeetingJoinPolicy } from "@denser/contracts";
import { Switch } from "@denser/design-system";
import { computed } from "vue";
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

/**
 * Derived from props only — no local mirror. The parent owns the policy:
 * on update it PATCHes it optimistically and the new value flows back
 * down as props, so the switch follows the server state instead of a
 * second copy of it. The checked state compares against the string
 * "knock" via isJoinPolicyKnock (a bare `knock` identifier is undefined).
 *
 * Binding: reka-ui v2 (pinned ^2.10.3) renamed SwitchRoot's controlled
 * state from `checked` / `update:checked` to `modelValue` /
 * `update:modelValue`. The design-system Switch forwards props/emits
 * to SwitchRoot, so `:checked` is ignored and the switch runs
 * uncontrolled — it animates, but the parent state never changes.
 */
const isKnock = computed(() => isJoinPolicyKnock(props.view.joinPolicy));

function onToggle(value: boolean) {
  if (props.view.disabled) return;
  emit("update", { joinPolicy: value ? "knock" : "open" });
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
        :model-value="isKnock"
        aria-label="Require guests to knock to join"
        @update:model-value="onToggle($event)"
      />
    </label>
    <p class="text-xs text-muted-foreground">
      {{ isKnock ? "Guests wait for the host to admit them." : "Anyone can join directly." }}
    </p>
  </fieldset>
</template>
