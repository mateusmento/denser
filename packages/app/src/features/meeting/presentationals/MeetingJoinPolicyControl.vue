<script setup lang="ts">
import type { MeetingJoinPolicy } from "@denser/contracts";
import { Button } from "@denser/design-system";
import { LockIcon, LockOpenIcon } from "@lucide/vue";
import { computed } from "vue";
import { isJoinPolicyKnock } from "../lib/lobby-view.js";
import MeetingMiniSwitch from "./MeetingMiniSwitch.vue";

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

const isKnock = computed(() => isJoinPolicyKnock(props.view.joinPolicy));

function onToggle() {
  if (props.view.disabled) return;
  emit("update", { joinPolicy: isKnock.value ? "open" : "knock" });
}
</script>

<template>
  <Button
    type="button"
    variant="outline"
    class="h-8 gap-1.5 rounded-full px-3 text-xs"
    :class="
      isKnock
        ? 'border-amber-500/40 bg-amber-500/10 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300 hover:bg-amber-500/20 hover:text-amber-700 dark:hover:bg-amber-500/20 dark:hover:text-amber-300'
        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300 hover:bg-emerald-500/20 hover:text-emerald-700 dark:hover:bg-emerald-500/20 dark:hover:text-emerald-300'
    "
    :aria-pressed="isKnock"
    :disabled="view.disabled"
    @click="onToggle"
  >
    <component :is="isKnock ? LockIcon : LockOpenIcon" class="size-3.5" aria-hidden="true" />
    {{ isKnock ? "Knock to join" : "Open to join" }}
    <MeetingMiniSwitch :on="isKnock" />
  </Button>
</template>
