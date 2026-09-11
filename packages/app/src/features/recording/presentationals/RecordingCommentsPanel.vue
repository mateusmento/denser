<script setup lang="ts">
import { Button, ScrollArea, Skeleton, Textarea } from "@denser/design-system";
import { formatMediaTime } from "@/modules/media";
import type { RecordingCommentsPanelView } from "../types";

const draft = defineModel<string>("draft", { required: true });
const stampAtPlayhead = defineModel<boolean>("stampAtPlayhead", { default: true });

defineProps<{
  view: RecordingCommentsPanelView;
}>();

const emit = defineEmits<{
  post: [];
  retry: [];
  seek: [seconds: number];
}>();

function formatOffset(ms: number): string {
  return formatMediaTime(ms / 1000);
}
</script>

<template>
  <div class="flex min-h-0 flex-col gap-3" data-slot="recording-comments-panel">
    <h2 class="text-sm font-medium">Comments</h2>

    <div v-if="view.state === 'loading'" class="space-y-2">
      <Skeleton class="h-4 w-2/3" />
      <Skeleton class="h-4 w-1/2" />
    </div>

    <div v-else-if="view.state === 'error'" class="space-y-2">
      <p class="text-sm text-muted-foreground">
        {{ view.errorMessage ?? "Couldn’t load comments." }}
      </p>
      <Button variant="outline" size="sm" class="w-fit" @click="emit('retry')">
        Retry
      </Button>
    </div>

    <ScrollArea
      v-else
      class="h-48 min-h-0"
      data-slot="recording-comments-list"
    >
      <ul class="space-y-3 pe-3">
        <li v-if="view.comments.length === 0" class="text-sm text-muted-foreground">
          No comments yet.
        </li>
        <li
          v-for="comment in view.comments"
          :key="comment.id"
          class="space-y-0.5"
          data-slot="recording-comment-item"
        >
          <div class="flex flex-wrap items-baseline gap-2">
            <p class="text-xs font-medium text-muted-foreground">{{ comment.authorName }}</p>
            <button
              v-if="comment.timeOffsetMs != null"
              type="button"
              class="text-xs tabular-nums text-sky-600 underline-offset-2 hover:underline"
              :aria-label="`Seek to ${formatOffset(comment.timeOffsetMs)}`"
              @click="emit('seek', comment.timeOffsetMs / 1000)"
            >
              {{ formatOffset(comment.timeOffsetMs) }}
            </button>
          </div>
          <p class="text-sm whitespace-pre-wrap">{{ comment.displayContent }}</p>
        </li>
      </ul>
    </ScrollArea>

    <form
      v-if="view.canCompose"
      class="flex flex-col gap-2"
      data-slot="recording-comments-composer"
      @submit.prevent="emit('post')"
    >
      <Textarea
        v-model="draft"
        rows="3"
        placeholder="Add a comment…"
        :disabled="view.posting"
        class="min-h-20 resize-none"
      />
      <div class="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <label class="flex items-center gap-2 text-xs text-muted-foreground">
          <input
            v-model="stampAtPlayhead"
            type="checkbox"
            class="size-3.5 shrink-0 accent-primary"
            :disabled="view.posting"
          />
          <span>
            Stamp at playhead
            <template v-if="stampAtPlayhead && view.playheadLabel">
              ({{ view.playheadLabel }})
            </template>
          </span>
        </label>
        <Button
          type="submit"
          size="sm"
          class="w-fit shrink-0"
          :disabled="!view.canPost || view.posting"
        >
          {{ view.posting ? "Posting…" : "Comment" }}
        </Button>
      </div>
    </form>

    <div
      v-else-if="view.signInHref"
      class="rounded-lg border border-border px-3 py-3 text-sm"
      data-slot="recording-comments-sign-in"
    >
      <p class="text-muted-foreground">Sign in to leave a comment.</p>
      <Button as-child variant="outline" size="sm" class="mt-2 w-fit">
        <a :href="view.signInHref">Sign in</a>
      </Button>
    </div>
  </div>
</template>
