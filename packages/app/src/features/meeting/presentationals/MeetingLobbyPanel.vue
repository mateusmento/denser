<script setup lang="ts">
import { Button, Switch, cn } from "@denser/design-system";
import { MicIcon, MicOffIcon, VideoIcon, VideoOffIcon } from "@lucide/vue";
import { computed } from "vue";
import type { MeetingLobbyPanelView } from "../types";

const props = defineProps<{
  view: MeetingLobbyPanelView;
}>();

const emit = defineEmits<{
  start: [];
  join: [];
  askToJoin: [];
  toggleCamera: [];
  toggleMic: [];
  retry: [];
  admit: [attendeeId: string];
}>();

const cameraOn = computed({
  get: () => props.view.cameraOn,
  set: () => emit("toggleCamera"),
});
const micOn = computed({
  get: () => props.view.micOn,
  set: () => emit("toggleMic"),
});

function primaryLabel(): string {
  switch (props.view.phase) {
    case "idle_host":
      return "Start meeting";
    case "live_open":
      return "Join";
    case "live_knock":
      return "Ask to join";
    case "waiting_admit":
      return "Waiting for host…";
    default:
      return "Join";
  }
}

function showPrimary(): boolean {
  return (
    props.view.phase === "idle_host" ||
    props.view.phase === "live_open" ||
    props.view.phase === "live_knock" ||
    props.view.phase === "waiting_admit"
  );
}

function onPrimary() {
  if (props.view.acting) return;
  if (props.view.phase === "idle_host") emit("start");
  else if (props.view.phase === "live_open") emit("join");
  else if (props.view.phase === "live_knock") emit("askToJoin");
}
</script>

<template>
  <div
    class="flex w-full max-w-sm flex-col gap-4 rounded-xl border bg-background p-4 shadow-sm"
    data-slot="meeting-lobby-panel"
  >
    <header class="space-y-1">
      <h2 class="text-base font-semibold leading-tight">{{ view.roomTitle }}</h2>
      <p class="text-xs text-muted-foreground">
        {{ view.joinPolicy === "knock" ? "Private meeting · knock to enter" : "Open meeting" }}
      </p>
    </header>

    <div
      v-if="view.phase === loading"
      class="space-y-2 text-sm text-muted-foreground"
      data-slot="meeting-lobby-loading"
    >
      Loading lobby…
    </div>

    <div
      v-else-if="view.phase === error"
      class="space-y-2"
      data-slot="meeting-lobby-error"
    >
      <p class="text-sm text-muted-foreground">
        {{ view.errorMessage ?? "Couldn’t load this meeting room." }}
      </p>
      <Button variant="outline" size="sm" class="w-fit" @click="emit(retry)">Retry</Button>
    </div>

    <template v-else>
      <div class="flex items-center gap-4" data-slot="meeting-lobby-devices">
        <label class="flex items-center gap-2 text-sm">
          <component
            :is="view.cameraOn ? VideoIcon : VideoOffIcon"
            class="size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <span class="sr-only">Camera</span>
          <Switch v-model="cameraOn" aria-label="Camera on join" />
        </label>
        <label class="flex items-center gap-2 text-sm">
          <component
            :is="view.micOn ? MicIcon : MicOffIcon"
            class="size-4 text-muted-foreground"
            aria-hidden="true"
          />
          <span class="sr-only">Microphone</span>
          <Switch v-model="micOn" aria-label="Microphone on join" />
        </label>
      </div>

      <div v-if="view.attendees.length > 0" class="space-y-2" data-slot="meeting-lobby-attendees">
        <p class="text-xs font-medium text-muted-foreground">In lobby</p>
        <ul class="space-y-2">
          <li
            v-for="attendee in view.attendees"
            :key="attendee.id"
            class="flex items-center justify-between gap-2"
          >
            <span
              class="rounded-full bg-muted px-2.5 py-1 text-xs"
              :class="cn(!attendee.admitted && opacity-60)"
            >
              {{ attendee.name }}
              <span v-if="!attendee.admitted" class="text-muted-foreground"> · waiting</span>
            </span>
            <Button
              v-if="view.canManageAttendees && !attendee.admitted"
              variant="outline"
              size="sm"
              :disabled="view.actingAttendeeId === attendee.id"
              @click="emit(admit, attendee.id)"
            >
              Admit
            </Button>
          </li>
        </ul>
      </div>

      <p
        v-else-if="view.phase === idle_guest"
        class="text-sm text-muted-foreground"
        data-slot="meeting-lobby-waiting-host"
      >
        Waiting for a host to start the meeting.
      </p>

      <Button
        v-if="showPrimary()"
        size="sm"
        class="w-fit"
        :disabled="view.acting || view.phase === waiting_admit"
        data-slot="meeting-lobby-primary"
        @click="onPrimary"
      >
        {{ view.acting ? "Working…" : primaryLabel() }}
      </Button>
    </template>
  </div>
</template>
