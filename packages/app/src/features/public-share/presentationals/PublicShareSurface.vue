<script setup lang="ts">
import { Button, Skeleton } from "@denser/design-system";
import { VideoPlayer } from "@/modules/media";
import { computed, ref } from "vue";
import type { PublicShareContentView, PublicShareSurfaceView } from "../types";

const props = defineProps<{
  view: PublicShareSurfaceView;
  content?: PublicShareContentView;
  /** When set, anonymous social is gated behind this sign-in URL. */
  signInHref?: string;
}>();

const emit = defineEmits<{
  retry: [];
}>();

const playerRef = ref<{ seekTo: (seconds: number) => void } | null>(null);

defineExpose({
  seekTo: (seconds: number) => playerRef.value?.seekTo(seconds),
});

const headline = computed(() => {
  const payload = props.content?.payload;
  if (!payload) return "Shared";
  switch (payload.kind) {
    case "space":
      return payload.space.title || "Shared space";
    case "recording":
      return payload.recording.title || "Shared recording";
    case "document":
      return payload.document.title || "Shared document";
    case "conversation":
      return payload.conversation.title || "Shared conversation";
    case "artifact":
      return payload.artifact.title || "Shared artifact";
  }
});

const kindLabel = computed(() => {
  const payload = props.content?.payload;
  if (!payload) return "";
  switch (payload.kind) {
    case "space":
      return "Space";
    case "recording":
      return "Recording";
    case "document":
      return "Document";
    case "conversation":
      return "Conversation";
    case "artifact":
      return "Artifact";
  }
});

const recordingReactions = computed(() => {
  const payload = props.content?.payload;
  if (!payload || payload.kind !== "recording") return [];
  return payload.recording.reactions ?? [];
});
</script>

<template>
  <div class="min-h-svh bg-background text-foreground" data-slot="public-share-surface">
    <header class="border-b border-border px-6 py-4">
      <p class="text-xs font-medium tracking-wide text-muted-foreground uppercase">Public share</p>
    </header>

    <main class="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-10">
      <template v-if="view.state === 'loading'">
        <Skeleton class="h-8 w-1/2" />
        <Skeleton class="h-4 w-1/3" />
        <Skeleton class="aspect-video w-full rounded-xl" />
      </template>

      <template v-else-if="view.state === 'error' || view.state === 'not_found'">
        <div class="space-y-3">
          <h1 class="text-2xl font-semibold tracking-tight">Link unavailable</h1>
          <p class="text-sm text-muted-foreground">
            {{ view.errorMessage ?? "This shared link could not be opened." }}
          </p>
          <Button
            v-if="view.state === 'error'"
            variant="outline"
            size="sm"
            class="w-fit"
            @click="emit('retry')"
          >
            Retry
          </Button>
        </div>
      </template>

      <template v-else-if="content">
        <div class="space-y-2">
          <p class="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            {{ kindLabel }}
          </p>
          <h1 class="text-2xl font-semibold tracking-tight">{{ headline }}</h1>
        </div>

        <template v-if="content.payload.kind === 'recording'">
          <VideoPlayer
            ref="playerRef"
            :src="content.payload.recording.url"
            :label="headline"
          />

          <div class="flex flex-col gap-3" data-slot="public-share-recording-social">
            <div
              v-if="recordingReactions.length > 0"
              class="flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
              data-slot="public-share-reactions"
              aria-label="Reactions"
            >
              <span
                v-for="reaction in recordingReactions"
                :key="reaction.emoji"
                class="rounded-md bg-muted px-2 py-0.5"
              >
                {{ reaction.emoji }} {{ reaction.count }}
              </span>
            </div>

            <div v-if="$slots.transcription" data-slot="public-share-transcription">
              <slot name="transcription" />
            </div>

            <div
              v-if="signInHref"
              class="rounded-lg border border-border px-3 py-3 text-sm"
              data-slot="public-share-sign-in"
            >
              <p class="text-muted-foreground">Sign in to comment or react on this recording.</p>
              <Button as-child variant="outline" size="sm" class="mt-2 w-fit">
                <a :href="signInHref">Sign in</a>
              </Button>
            </div>
          </div>
        </template>

        <div
          v-else-if="content.payload.kind === 'space'"
          class="rounded-xl border border-border px-4 py-6 text-sm text-muted-foreground"
        >
          Nested spaces under this published space are reachable to visitors. Artifacts stay
          member-only until each one is published separately.
        </div>

        <div
          v-else
          class="rounded-xl border border-border px-4 py-6 text-sm text-muted-foreground"
        >
          A dedicated viewer for this content is coming soon. The share link resolved successfully.
        </div>
      </template>
    </main>
  </div>
</template>
