<script setup lang="ts">
import type { MeetingId } from "@denser/contracts";
import { apiClient } from "@/lib/api";
import { computed, onMounted, ref, toRef, watch } from "vue";
import { useMeetingLiveKitSession } from "../composables/useMeetingLiveKitSession";
import MeetingInCallPanel from "../presentationals/MeetingInCallPanel.vue";

const props = defineProps<{
  meetingId: MeetingId;
  roomTitle: string;
  canEnd?: boolean;
  displayName?: string;
  cameraOn?: boolean;
  micOn?: boolean;
}>();

const emit = defineEmits<{
  left: [];
  ended: [];
}>();

const roomTitle = toRef(props, "roomTitle");
const canEnd = computed(() => props.canEnd ?? false);
const displayName = computed(() => props.displayName ?? "You");
const cameraOn = computed(() => props.cameraOn ?? true);
const micOn = computed(() => props.micOn ?? true);

const {
  view,
  connect,
  toggleCamera,
  toggleMic,
  toggleScreenShare,
  togglePin,
  setLayout,
  leave,
} = useMeetingLiveKitSession({
  roomTitle,
  canEnd,
  displayName,
  cameraOn,
  micOn,
});

const bootError = ref<string | null>(null);

async function join() {
  bootError.value = null;
  try {
    const { credentials } = await apiClient.getMeetingJoinCredentials(props.meetingId);
    await connect(credentials);
  } catch (error) {
    bootError.value =
      error instanceof Error ? error.message : "Couldn’t fetch join credentials.";
  }
}

async function onLeave() {
  try {
    await apiClient.leaveMeeting(props.meetingId);
  } catch {
    // Still disconnect local LiveKit even if leave API fails.
  }
  await leave();
  emit("left");
}

async function onEnd() {
  try {
    await apiClient.endMeeting(props.meetingId);
  } finally {
    await leave();
    emit("ended");
  }
}

onMounted(() => {
  join().catch(() => undefined);
});

watch(
  () => props.meetingId,
  () => {
    join().catch(() => undefined);
  },
);
</script>

<template>
  <MeetingInCallPanel
    :view="
      bootError
        ? {
            ...view,
            phase: 'error',
            errorMessage: bootError,
          }
        : view
    "
    @toggle-camera="toggleCamera()"
    @toggle-mic="toggleMic()"
    @toggle-screen-share="toggleScreenShare()"
    @set-layout="setLayout($event)"
    @toggle-pin="togglePin($event)"
    @leave="onLeave()"
    @end="onEnd()"
    @retry="join()"
  />
</template>
