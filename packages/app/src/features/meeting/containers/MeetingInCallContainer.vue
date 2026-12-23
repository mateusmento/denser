<script setup lang="ts">
import type { MeetingId } from "@denser/contracts";
import { apiClient } from "@/lib/api";
import { computed, onBeforeUnmount, onMounted, ref, toRef, watch } from "vue";
import { useMeetingLiveKitSession } from "../composables/useMeetingLiveKitSession";
import type { MeetingInCallAttendeeView } from "../incall-types";
import MeetingInCallPanel from "../presentationals/MeetingInCallPanel.vue";

const props = defineProps<{
  meetingId: MeetingId;
  roomTitle: string;
  canEnd?: boolean;
  displayName?: string;
  cameraOn?: boolean;
  micOn?: boolean;
  attendees?: readonly MeetingInCallAttendeeView[];
  canManageAttendees?: boolean;
  actingAttendeeId?: string | null;
  recordingActive?: boolean;
}>();

const emit = defineEmits<{
  left: [];
  ended: [];
  admit: [attendeeId: string];
}>();

const roomTitle = toRef(props, "roomTitle");
const canEnd = computed(() => props.canEnd ?? false);
const displayName = computed(() => props.displayName ?? "You");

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
  cameraOn: toRef(props, "cameraOn"),
  micOn: toRef(props, "micOn"),
});

const bootError = ref<string | null>(null);

const panelView = computed(() => {
  const base = bootError.value
    ? { ...view.value, phase: "error" as const, errorMessage: bootError.value }
    : view.value;
  return {
    ...base,
    attendees: props.attendees ?? [],
    canManageAttendees: props.canManageAttendees ?? false,
    actingAttendeeId: props.actingAttendeeId ?? null,
    recordingActive: props.recordingActive ?? false,
  };
});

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

onBeforeUnmount(() => {
  apiClient.leaveMeeting(props.meetingId).catch(() => undefined);
});

watch(
  () => props.meetingId,
  async (_next, prev) => {
    if (prev) {
      try {
        await apiClient.leaveMeeting(prev);
      } catch {
        // Still join the new meeting even if leaving the old one fails.
      }
    }
    join().catch(() => undefined);
  },
);
</script>

<template>
  <MeetingInCallPanel
    :view="panelView"
    @toggle-camera="toggleCamera()"
    @toggle-mic="toggleMic()"
    @toggle-screen-share="toggleScreenShare()"
    @set-layout="setLayout($event)"
    @toggle-pin="togglePin($event)"
    @leave="onLeave()"
    @end="onEnd()"
    @retry="join()"
    @admit="emit('admit', $event)"
  />
</template>
