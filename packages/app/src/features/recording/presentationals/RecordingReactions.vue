<script setup lang="ts">
import { Button } from "@denser/design-system";
import type { RecordingReactionView } from "../types";

const QUICK_EMOJIS = ["👍", "🎉", "❤️", "✅"] as const;

const props = withDefaults(
  defineProps<{
    reactions: readonly RecordingReactionView[];
    /** When false, reactions are display-only (e.g. anonymous public). */
    canReact?: boolean;
  }>(),
  { canReact: true },
);

const emit = defineEmits<{
  react: [emoji: string];
}>();

function isPresent(emoji: string): boolean {
  return props.reactions.some((reaction) => reaction.emoji === emoji);
}

function onReact(emoji: string) {
  if (!props.canReact) return;
  emit("react", emoji);
}
</script>

<template>
  <div
    class="flex flex-wrap items-center gap-1"
    data-slot="recording-reactions"
    role="group"
    aria-label="Reactions"
  >
    <Button
      v-for="reaction in reactions"
      :key="reaction.emoji"
      size="xs"
      :variant="reaction.mine ? 'secondary' : 'ghost'"
      :aria-pressed="reaction.mine"
      :disabled="!canReact"
      @click="onReact(reaction.emoji)"
    >
      {{ reaction.emoji }} {{ reaction.count }}
    </Button>
    <template v-if="canReact">
      <Button
        v-for="emoji in QUICK_EMOJIS"
        v-show="!isPresent(emoji)"
        :key="`add-${emoji}`"
        size="xs"
        variant="ghost"
        :aria-label="`React with ${emoji}`"
        @click="onReact(emoji)"
      >
        {{ emoji }}
      </Button>
    </template>
  </div>
</template>
