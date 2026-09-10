<script setup lang="ts">
import { Button, Skeleton } from "@denser/design-system";
import { VideoPlayer } from "@/modules/media";
import { computed } from "vue";
import type { PublicShareContentView, PublicShareSurfaceView } from "../types";

const props = defineProps<{
  view: PublicShareSurfaceView;
  content?: PublicShareContentView;
}>();

const emit = defineEmits<{
  retry: [];
}>();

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

        <VideoPlayer
          v-if="content.payload.kind === 'recording'"
          :src="content.payload.recording.url"
          :label="headline"
        />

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
