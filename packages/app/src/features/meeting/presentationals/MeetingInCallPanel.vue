<script setup lang="ts">
import { Button, Skeleton } from "@denser/design-system";
import { computed } from "vue";
import type { MeetingInCallLayoutMode, MeetingInCallPanelView } from "../incall-types";
import { projectInCallLayout } from "../lib/incall-layout";
import MeetingInCallControls from "./MeetingInCallControls.vue";
import MeetingTile from "./MeetingTile.vue";

const props = defineProps<{
  view: MeetingInCallPanelView;
}>();

const emit = defineEmits<{
  toggleCamera: [];
  toggleMic: [];
  toggleScreenShare: [];
  setLayout: [mode: MeetingInCallLayoutMode];
  togglePin: [tileId: string];
  leave: [];
  end: [];
  retry: [];
}>();

const layout = computed(() => projectInCallLayout(props.view.tiles, props.view.layoutMode));

const controlsView = computed(() => ({
  cameraOn: props.view.cameraOn,
  micOn: props.view.micOn,
  screenSharing: props.view.screenSharing,
  layoutMode: props.view.layoutMode,
  canEnd: props.view.canEnd,
  acting: props.view.acting,
}));
</script>

<template>
  <section
    class="relative flex min-h-[24rem] flex-col gap-3 rounded-xl border bg-background p-3"
    data-slot="meeting-in-call-panel"
  >
    <header class="flex items-baseline justify-between gap-2 px-1">
      <h2 class="text-sm font-medium">{{ view.roomTitle }}</h2>
      <div class="flex items-center gap-2 text-xs text-muted-foreground">
        <span
          v-if="view.recordingActive"
          class="inline-flex items-center gap-1 text-destructive"
          data-slot="meeting-recording-indicator"
        >
          <span class="size-1.5 rounded-full bg-destructive" aria-hidden="true" />
          Recording
        </span>
        <p v-if="view.phase === 'connecting'">Connecting…</p>
        <p v-else-if="view.phase === 'reconnecting'">Reconnecting…</p>
      </div>
    </header>

    <div v-if="view.phase === 'connecting'" class="grid flex-1 gap-2 sm:grid-cols-2">
      <Skeleton class="aspect-video w-full rounded-xl" />
      <Skeleton class="aspect-video w-full rounded-xl" />
    </div>

    <div v-else-if="view.phase === 'error'" class="flex flex-1 flex-col justify-center gap-2 px-2">
      <p class="text-sm text-muted-foreground">
        {{ view.errorMessage ?? "Couldn’t join the meeting media room." }}
      </p>
      <Button variant="outline" size="sm" class="w-fit" @click="emit('retry')">Retry</Button>
    </div>

    <div v-else class="flex min-h-0 flex-1 flex-col gap-3">
      <div
        v-if="layout.mode === 'speaker' && layout.featured"
        class="flex min-h-0 flex-1 flex-col gap-2"
        data-slot="meeting-in-call-speaker"
      >
        <MeetingTile
          :tile="layout.featured"
          variant="featured"
          @select="emit('togglePin', $event)"
        />
        <div v-if="layout.dock.length" class="flex gap-2 overflow-x-auto pb-1">
          <MeetingTile
            v-for="tile in layout.dock"
            :key="tile.id"
            :tile="tile"
            variant="dock"
            @select="emit('togglePin', $event)"
          />
        </div>
      </div>

      <div
        v-else
        class="grid min-h-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-2"
        data-slot="meeting-in-call-grid"
      >
        <MeetingTile
          v-for="tile in layout.grid"
          :key="tile.id"
          :tile="tile"
          variant="grid"
          @select="emit('togglePin', $event)"
        />
        <p
          v-if="layout.grid.length === 0"
          class="col-span-full self-center text-center text-sm text-muted-foreground"
        >
          Waiting for participants…
        </p>
      </div>
    </div>

    <div
      v-if="view.liveCaptionsEnabled && view.phase === 'connected'"
      class="rounded-lg border bg-muted/40 px-3 py-2 text-sm text-muted-foreground"
      data-slot="meeting-live-captions"
    >
      {{ view.liveCaptionText?.trim() || "Listening for captions…" }}
    </div>

    <div class="flex justify-center">
      <MeetingInCallControls
        :view="controlsView"
        @toggle-camera="emit('toggleCamera')"
        @toggle-mic="emit('toggleMic')"
        @toggle-screen-share="emit('toggleScreenShare')"
        @set-layout="emit('setLayout', $event)"
        @leave="emit('leave')"
        @end="emit('end')"
      />
    </div>
  </section>
</template>
