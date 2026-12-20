<script setup lang="ts">
import { Badge, Button, Skeleton } from "@denser/design-system";
import { UsersIcon } from "@lucide/vue";
import { computed, ref, watch } from "vue";
import type { MeetingInCallLayoutMode, MeetingInCallPanelView } from "../incall-types";
import { projectInCallLayout } from "../lib/incall-layout";
import MeetingInCallControls from "./MeetingInCallControls.vue";
import MeetingPeoplePanel from "./MeetingPeoplePanel.vue";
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
  admit: [attendeeId: string];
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

const peopleView = computed(() => ({
  attendees: props.view.attendees,
  canManageAttendees: props.view.canManageAttendees,
  actingAttendeeId: props.view.actingAttendeeId,
}));

const waiting = computed(() => props.view.attendees.filter((attendee) => attendee.waiting));
const firstWaiting = computed(() => waiting.value[0] ?? null);

const peopleOpen = ref(props.view.canManageAttendees && waiting.value.length > 0);
watch(waiting, (next, prev) => {
  if (props.view.canManageAttendees && next.length > (prev?.length ?? 0)) {
    peopleOpen.value = true;
  }
});
</script>

<template>
  <section
    class="relative flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-zinc-950 text-white"
    data-slot="meeting-in-call-panel"
  >
    <header class="flex items-center gap-3 px-4 py-3">
      <h2 class="min-w-0 truncate text-sm font-medium">{{ view.roomTitle }}</h2>
      <span
        v-if="view.recordingActive"
        class="inline-flex shrink-0 items-center gap-1.5 text-xs text-red-400"
        data-slot="meeting-recording-indicator"
      >
        <span class="size-1.5 rounded-full bg-red-500" aria-hidden="true" />
        Recording
      </span>
      <p v-if="view.phase === 'connecting'" class="shrink-0 text-xs text-white/60">Connecting…</p>
      <p v-else-if="view.phase === 'reconnecting'" class="shrink-0 text-xs text-white/60">
        Reconnecting…
      </p>
      <div class="ml-auto flex shrink-0 items-center gap-2">
        <span class="text-xs text-white/60">{{ view.tiles.length }} in call</span>
        <Button
          variant="ghost"
          size="sm"
          class="gap-1.5 rounded-full text-white hover:bg-white/10 hover:text-white"
          aria-label="People"
          @click="peopleOpen = !peopleOpen"
        >
          <UsersIcon class="size-4" aria-hidden="true" />
          People
          <Badge v-if="waiting.length" variant="destructive" class="rounded-full px-1.5">
            {{ waiting.length }}
          </Badge>
        </Button>
      </div>
    </header>

    <div
      v-if="firstWaiting && !peopleOpen && view.canManageAttendees"
      class="absolute inset-x-0 top-14 z-20 flex justify-center px-4"
      data-slot="meeting-knock-banner"
    >
      <div
        class="flex items-center gap-3 rounded-full bg-white px-3 py-1.5 text-sm text-zinc-900 shadow-xl"
      >
        <span>{{ firstWaiting.name }} is waiting to join</span>
        <Button size="sm" class="rounded-full" @click="emit('admit', firstWaiting.id)">
          Admit
        </Button>
        <Button variant="ghost" size="sm" class="rounded-full" @click="peopleOpen = true">
          View
        </Button>
      </div>
    </div>

    <div v-if="view.phase === 'connecting'" class="grid flex-1 gap-3 px-4 pb-24 sm:grid-cols-2">
      <Skeleton class="aspect-video w-full rounded-2xl" />
      <Skeleton class="aspect-video w-full rounded-2xl" />
    </div>

    <div
      v-else-if="view.phase === 'error'"
      class="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center"
    >
      <p class="text-sm text-white/70">
        {{ view.errorMessage ?? "Couldn’t join the meeting media room." }}
      </p>
      <Button variant="secondary" size="sm" @click="emit('retry')">Retry</Button>
    </div>

    <div v-else class="flex min-h-0 flex-1 gap-3 px-4">
      <div class="flex min-w-0 flex-1 flex-col pb-24">
        <div
          v-if="layout.mode === 'speaker' && layout.featured"
          class="flex min-h-0 flex-1 flex-col gap-3"
          data-slot="meeting-in-call-speaker"
        >
          <MeetingTile
            :tile="layout.featured"
            variant="featured"
            @select="emit('togglePin', $event)"
          />
          <div v-if="layout.dock.length" class="flex gap-3 overflow-x-auto pb-1">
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
          class="grid min-h-0 flex-1 grid-cols-1 place-content-center gap-3 sm:grid-cols-2"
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
            class="col-span-full self-center text-center text-sm text-white/60"
          >
            Waiting for participants…
          </p>
        </div>
      </div>

      <MeetingPeoplePanel
        v-if="peopleOpen"
        :view="peopleView"
        @admit="emit('admit', $event)"
        @close="peopleOpen = false"
      />
    </div>

    <div
      v-if="view.liveCaptionsEnabled && view.phase === 'connected'"
      class="pointer-events-none absolute inset-x-0 bottom-20 z-10 flex justify-center px-4"
      data-slot="meeting-live-captions"
    >
      <p
        class="max-w-xl rounded-full bg-black/60 px-4 py-1.5 text-center text-sm text-white/90 backdrop-blur"
      >
        {{ view.liveCaptionText?.trim() || "Listening for captions…" }}
      </p>
    </div>

    <div class="absolute inset-x-0 bottom-4 z-10 flex justify-center px-4">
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
