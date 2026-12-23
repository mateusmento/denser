<script setup lang="ts">
import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@denser/design-system";
import {
  ChevronDownIcon,
  MicIcon,
  MicOffIcon,
  VideoIcon,
  VideoOffIcon,
} from "@lucide/vue";
import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { MeetingLobbyPanelView } from "../types";
import { joinPolicyLabel, micLevelBarHeights } from "../lib/lobby-view.js";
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
  toggleCamera: [];
  toggleMic: [];
  retry: [];
}>();

const videoRef = ref<HTMLVideoElement | null>(null);
const optionsOpen = ref(false);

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
            </Button>            <Button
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
            <p class="text-sm text-muted-foreground">
              <span v-if="isLive" class="inline-flex items-center gap-1.5">
                <span class="size-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                Live now · {{ view.attendees.length }} in the call
              </span>
              <span v-else-if="view.phase === 'idle_guest'">
                Waiting for a host to start the meeting.
              </span>
              <span v-else>Not started yet</span>
              <span> · {{ joinPolicyLabel(view.joinPolicy) }}</span>
            </p>
          </div>

          <div v-if="isLive && view.attendees.length" class="space-y-2">
            <p class="text-xs font-medium tracking-wide text-muted-foreground uppercase">
              In the call
            </p>
            <ul class="space-y-2">
              <li
                v-for="attendee in view.attendees"
                :key="attendee.id"
                class="flex items-center gap-2.5 text-sm"
              >
                <span
                  class="flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
                  :style="{ background: participantGradient(attendee.name) }"
                >
                  {{ attendee.name.slice(0, 1).toUpperCase() }}
                </span>
                {{ attendee.name }}
              </li>
            </ul>
          </div>

          <Button
            v-if="showPrimary()"
            size="lg"
            class="w-full"
            :disabled="view.acting || view.phase === 'waiting_admit'"
            data-slot="meeting-lobby-primary"
            @click="onPrimary"
          >
            {{ view.acting ? "Working…" : primaryLabel() }}
          </Button>
          <p v-if="view.phase === 'waiting_admit'" class="text-sm text-muted-foreground">
            The host will let you in when they’re ready.
          </p>

          <Collapsible v-if="$slots.options" v-model:open="optionsOpen" class="pt-1">
            <CollapsibleTrigger
              class="flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Meeting options
              <ChevronDownIcon
                class="size-4 transition-transform"
                :class="optionsOpen && 'rotate-180'"
                aria-hidden="true"
              />
            </CollapsibleTrigger>
            <CollapsibleContent class="space-y-5 pt-4">
              <slot name="options" />
            </CollapsibleContent>
          </Collapsible>
        </div>
      </div>
    </template>
  </div>
</template>
