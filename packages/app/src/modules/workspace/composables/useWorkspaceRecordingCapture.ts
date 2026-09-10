import type { SpaceId } from "@denser/contracts";
import { ref } from "vue";

export type WorkspaceRecordingCaptureState =
  | { open: false }
  | { open: true; spaceId: SpaceId };

const captureState = ref<WorkspaceRecordingCaptureState>({ open: false });

export function useWorkspaceRecordingCapture() {
  function openRecordingCapture(spaceId: SpaceId) {
    captureState.value = { open: true, spaceId };
  }

  function closeRecordingCapture() {
    captureState.value = { open: false };
  }

  return {
    captureState,
    openRecordingCapture,
    closeRecordingCapture,
  };
}
