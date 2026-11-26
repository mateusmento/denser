<script setup lang="ts">
import { useVideoRecordingSetup } from "@/features/conversation/composables/useVideoRecordingSetup";
import VideoRecordingControlsPopover from "@/features/conversation/presentationals/VideoRecordingControlsPopover.vue";
import VideoRecordingSetupDialog from "@/features/conversation/presentationals/VideoRecordingSetupDialog.vue";
import type { CameraCircleLayout } from "@/features/conversation/lib/video-recording-composite";
import {
  shouldAutoCloseDialogOnIdle,
  shouldTeardownOnDialogClose,
} from "@/features/conversation/lib/video-recording-capture-lifecycle";
import type { CameraResizeHandle } from "@/features/conversation/lib/video-recording-resize";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { uploadSpaceFile } from "@/lib/upload/space-upload";
import type { SpaceId } from "@denser/contracts";
import { toast } from "@denser/design-system";
import { useQueryClient } from "@tanstack/vue-query";
import { computed, ref, watch } from "vue";

const props = defineProps<{
  spaceId: SpaceId;
}>();

const emit = defineEmits<{
  close: [];
}>();

const queryClient = useQueryClient();
const open = ref(true);
const saving = ref(false);
const setup = useVideoRecordingSetup();
const setupView = computed(() => setup.view.value);
const previewCanvas = computed(() => setup.previewCanvas.value);

watch(
  open,
  (isOpen, wasOpen) => {
    if (!isOpen && wasOpen) {
      if (
        !shouldTeardownOnDialogClose({
          phase: setup.phase.value,
          saving: saving.value,
        })
      ) {
        return;
      }
      setup.cancel();
      emit("close");
    }
  },
);

watch(
  () => setup.phase.value,
  (phase, previous) => {
    if (
      shouldAutoCloseDialogOnIdle({
        phase,
        previousPhase: previous,
        open: open.value,
        saving: saving.value,
      })
    ) {
      open.value = false;
    }
  },
);

const controlsPopoverVisible = computed(
  () =>
    (setup.phase.value === "recording" || setup.phase.value === "finalizing") && !open.value,
);

async function begin() {
  const started = await setup.begin();
  if (!started) {
    if (setup.view.value.error) toast(setup.view.value.error);
    open.value = false;
    emit("close");
  }
}

begin().catch(() => {
  open.value = false;
  emit("close");
});

async function onCancel() {
  setup.cancel();
  open.value = false;
  emit("close");
}

async function onStart() {
  await setup.startRecording();
  open.value = false;
}

async function onStop() {
  // Mark saving before stop: stopRecording ends in phase "idle", which would
  // otherwise auto-close and unmount this host mid-upload.
  saving.value = true;
  try {
    const file = await setup.stopRecording();
    open.value = false;
    if (!file || file.size === 0) {
      toast("Recording failed");
      return;
    }

    const uploaded = await uploadSpaceFile(apiClient, props.spaceId, file);
    const title = file.name.replace(/\.[^.]+$/, "") || "Recording";
    await apiClient.createRecording({
      attachmentId: uploaded.id,
      title,
      locationKind: "space",
      locationId: props.spaceId,
    });
    await queryClient.invalidateQueries({ queryKey: queryKeys.space(props.spaceId) });
    await queryClient.invalidateQueries({ queryKey: queryKeys.home() });
    toast("Recording saved to this space");
  } catch (error) {
    toast(error instanceof Error ? error.message : "Failed to save recording");
  } finally {
    saving.value = false;
    emit("close");
  }
}

function onMoveCamera(payload: {
  displayX: number;
  displayY: number;
  displayWidth: number;
  displayHeight: number;
}) {
  const { cameraLayout, frameWidth, frameHeight } = setup.view.value;
  const scale = Math.min(payload.displayWidth / frameWidth, payload.displayHeight / frameHeight);
  const contentWidth = frameWidth * scale;
  const contentHeight = frameHeight * scale;
  const offsetX = (payload.displayWidth - contentWidth) / 2;
  const offsetY = (payload.displayHeight - contentHeight) / 2;
  setup.setCameraLayout({
    x: (payload.displayX - offsetX) / scale,
    y: (payload.displayY - offsetY) / scale,
    diameter: cameraLayout.diameter,
  });
}

function onResizeCamera(payload: {
  handle: CameraResizeHandle;
  deltaCaptureX: number;
  deltaCaptureY: number;
  baseLayout?: CameraCircleLayout;
}) {
  setup.resizeCamera(
    payload.handle,
    payload.deltaCaptureX,
    payload.deltaCaptureY,
    payload.baseLayout,
  );
}
</script>

<template>
  <VideoRecordingSetupDialog
    v-model:open="open"
    :view="setupView"
    :preview-canvas="previewCanvas"
    @cancel="onCancel()"
    @start="onStart()"
    @stop="onStop()"
    @minimize="open = false"
    @move-camera="onMoveCamera($event)"
    @resize-camera="onResizeCamera($event)"
    @update:webcam-enabled="setup.setWebcamEnabled($event)"
    @update:screen-enabled="setup.setScreenEnabled($event)"
    @update:mic-enabled="setup.setMicEnabled($event)"
    @update:system-audio-enabled="setup.setSystemAudioEnabled($event)"
    @update:mirror-camera="setup.setMirrorCamera($event)"
    @update:overlay-edit-mode="setup.setOverlayEditMode($event)"
    @update:webcam-device-id="setup.setWebcamDeviceId($event)"
    @update:mic-device-id="setup.setMicDeviceId($event)"
  />
  <VideoRecordingControlsPopover
    :visible="controlsPopoverVisible"
    :view="setupView"
    :preview-canvas="previewCanvas"
    @stop="onStop()"
    @open-dialog="open = true"
  />
</template>
