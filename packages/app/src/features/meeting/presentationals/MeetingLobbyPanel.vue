<script setup lang="ts">
import { Button } from "@denser/design-system";
import {
  LockIcon,
  LockOpenIcon,
  MicIcon,
  MicOffIcon,
  VideoIcon,
  VideoOffIcon,
} from "@lucide/vue";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { MeetingLobbyPanelView } from "../types";
import { isJoinPolicyKnock, formatInCallSummary, micLevelBarHeights } from "../lib/lobby-view.js";
import { participantGradient } from "../lib/tile-gradient.js";

const props = withDefaults(
  defineProps<{
    view: MeetingLobbyPanelView;
    /** Live mic level (0..1) for the name-chip meter; 0 when silent or muted. */
    micLevel?: number;
  }>(),
  { micLevel: 0 },
);

const emit = defineEmits<{
  start: [];
  join: [];
  askToJoin: [];
  cancelKnock: [];
  toggleCamera: [];
  toggleMic: [];
  retry: [];
}>();

const videoRef = ref<HTMLVideoElement | null>(null);

watch(
  () => [props.view.previewStream, videoRef.value] as const,
  ([stream, el]) => {
    if (!el) return;
    el.srcObject = stream ?? null;
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  if (videoRef.value) videoRef.value.srcObject = null;
});

const isLive = computed(
  () =>
    props.view.phase === "live_open" ||
    props.view.phase === "live_knock" ||
    props.view.phase === "waiting_admit",
);

const micBarHeights = computed(() => micLevelBarHeights(props.micLevel));

const statusText = computed(() =>
  props.view.phase === "idle_guest"
    ? "Waiting for a host to start the meeting."
    : "Not started yet",
);
const isKnockPolicy = computed(() => isJoinPolicyKnock(props.view.joinPolicy));
const knockHint = computed(() =>
  isKnockPolicy.value
    ? "Guests wait for the host to admit them."
    : "Anyone can join directly.",
);
const inCallSummary = computed(() =>
  formatInCallSummary(props.view.attendees.map((attendee) => attendee.name)),
);

function primaryLabel(): string {
  switch (props.view.phase) {
    case "idle_host":
      return "Start meeting";
    case "live_open":
      return "Join";
    case "live_knock":
      return "Ask to join";
    default:
      return "Join";
  }
}

function showPrimary(): boolean {
  return (
    props.view.phase === "idle_host" ||
    props.view.phase === "live_open" ||
    props.view.phase === "live_knock"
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
  <div class="flex min-h-0 flex-1 flex-col gap-5" data-slot="meeting-lobby-panel">
    <div
      v-if="view.phase === 'loading'"
      class="text-sm text-muted-foreground"
      data-slot="meeting-lobby-loading"
    >
      Loading lobby…
    </div>

    <div v-else-if="view.phase === 'error'" class="space-y-2" data-slot="meeting-lobby-error">
      <p class="text-sm text-muted-foreground">
        {{ view.errorMessage ?? "Couldn’t load this meeting room." }}
      </p>
      <Button variant="outline" size="sm" class="w-fit" @click="emit('retry')">Retry</Button>
    </div>

    <template v-else>
      <div class="mx-auto grid w-full max-w-5xl flex-1 gap-5 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div
          class="relative aspect-video w-full overflow-hidden rounded-3xl bg-zinc-950"
          data-slot="meeting-lobby-preview"
        >
          <video
            v-if="view.cameraOn && view.previewStream"
            ref="videoRef"
            class="absolute inset-0 size-full object-cover"
            autoplay
            playsinline
            muted
          />
          <div
            v-else
            class="absolute inset-0 flex flex-col items-center justify-center gap-3"
            :style="{
              background:
                'linear-gradient(135deg, hsl(262 55% 30% / 0.9), hsl(294 60% 14% / 0.95))',
            }"
          >
            <div
              class="flex size-20 items-center justify-center rounded-full bg-white/15 text-3xl font-semibold text-white"
            >
              Y
            </div>
            <p class="text-sm text-white/70">
              {{ view.cameraOn ? "Starting camera…" : "Camera off" }}
            </p>
          </div>

          <span
            class="absolute top-4 left-4 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm"
            data-slot="meeting-lobby-preview-chip"
          >
            Preview
          </span>

          <div
            class="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-black/55 px-2.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm"
            data-slot="meeting-lobby-name-chip"
          >
            <span v-if="view.micOn" class="flex h-3.5 items-end gap-px" aria-hidden="true">
              <span
                v-for="(height, i) in micBarHeights"
                :key="i"
                class="w-[3px] rounded-full bg-emerald-400"
                :style="{ height: `${height}px` }"
              />
            </span>
            <span v-else class="flex h-3.5 items-end gap-px" aria-hidden="true">
              <span
                v-for="i in 5"
                :key="i"
                class="w-[3px] rounded-full bg-white/40"
                style="height: 4px"
              />
            </span>
            <MicOffIcon v-if="!view.micOn" class="size-3.5 text-white/70" aria-hidden="true" />
            {{ view.previewName }}
          </div>

          <div class="absolute inset-x-0 bottom-4 flex justify-center gap-2">
            <Button
              type="button"
              size="icon"
              :variant="view.micOn ? 'secondary' : 'destructive'"
              class="rounded-full shadow-lg"
              :aria-label="view.micOn ? 'Mute microphone' : 'Unmute microphone'"
              @click="emit('toggleMic')"
            >
              <component :is="view.micOn ? MicIcon : MicOffIcon" class="size-4" aria-hidden="true" />
            </Button>
            <Button
              type="button"
              size="icon"
              :variant="view.cameraOn ? 'secondary' : 'destructive'"
              class="rounded-full shadow-lg"
              :aria-label="view.cameraOn ? 'Turn camera off' : 'Turn camera on'"
              @click="emit('toggleCamera')"
            >
              <component
                :is="view.cameraOn ? VideoIcon : VideoOffIcon"
                class="size-4"
                aria-hidden="true"
              />
            </Button>
          </div>
        </div>

        <div class="flex flex-col gap-4">
          <div class="space-y-1.5">
            <h2 class="text-xl font-semibold leading-tight">{{ view.roomTitle }}</h2>
            <p class="flex items-center gap-2 text-sm text-muted-foreground">
              <span v-if="isLive" class="inline-flex items-center gap-1.5">
                <span class="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                Live now · {{ view.attendees.length }} in the call
              </span>
              <span v-else>{{ statusText }}</span>
              <span v-if="$slots.knock" class="ml-auto">
                <slot name="knock" />
              </span>
              <span
                v-else
                class="ml-auto inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium"
              >
                <component
                  :is="isKnockPolicy ? LockIcon : LockOpenIcon"
                  class="size-3.5"
                  aria-hidden="true"
                />
                {{ isKnockPolicy ? "Knock to join" : "Open to join" }}
              </span>
            </p>
            <p v-if="$slots.knock" class="text-xs text-muted-foreground">{{ knockHint }}</p>
          </div>

          <div
            v-if="isLive && view.attendees.length"
            class="flex items-center gap-3 rounded-2xl bg-muted/50 p-3.5"
            data-slot="meeting-lobby-in-call"
          >
            <div class="flex shrink-0 -space-x-2" aria-hidden="true">
              <span
                v-for="attendee in view.attendees.slice(0, 3)"
                :key="attendee.id"
                class="flex size-7 items-center justify-center rounded-full text-xs font-semibold text-white"
                :style="{ background: participantGradient(attendee.name) }"
              >
                {{ attendee.name.slice(0, 1).toUpperCase() }}
              </span>
            </div>
            <p class="text-sm">{{ inCallSummary }}</p>
          </div>

          <Button
            v-if="showPrimary()"
            size="lg"
            class="w-full"
            :disabled="view.acting"
            data-slot="meeting-lobby-primary"
            @click="onPrimary"
          >
            {{ view.acting ? "Working…" : primaryLabel() }}
          </Button>
          <div
            v-if="view.phase === 'waiting_admit'"
            class="space-y-2 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4"
            data-slot="meeting-lobby-waiting"
          >
            <p class="text-sm font-medium">Waiting to be admitted</p>
            <p class="text-sm text-muted-foreground">
              The host can see you knocking. Keep this tab open.
            </p>
            <Button variant="outline" size="sm" class="w-fit" @click="emit('cancelKnock')">
              Cancel request
            </Button>
          </div>

          <div
            v-if="$slots.capture"
            class="rounded-2xl bg-muted/50 p-4"
            data-slot="meeting-lobby-capture"
          >
            <div class="mb-3 flex items-baseline justify-between gap-2">
              <p class="text-sm font-medium">Capture</p>
              <p class="text-xs text-muted-foreground">
                {{ isLive ? "Applies to this meeting" : "Starts when you go live" }}
              </p>
            </div>
            <slot name="capture" />
          </div>
          <div
            v-else-if="!view.canManageAttendees && isLive && view.recordingActive"
            class="flex items-start gap-2.5 rounded-2xl bg-red-500/10 p-4"
            data-slot="meeting-lobby-recording-notice"
          >
            <span class="mt-1.5 size-2 shrink-0 rounded-full bg-red-500" aria-hidden="true" />
            <div class="space-y-0.5">
              <p class="text-sm font-medium">This meeting is being recorded</p>
              <p class="text-xs text-muted-foreground">
                {{
                  view.transcribing
                    ? "Your audio is being recorded and transcribed."
                    : "Your audio is being recorded."
                }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
