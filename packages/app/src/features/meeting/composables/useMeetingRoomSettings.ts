import type {
  ArtifactId,
  MeetingJoinPolicy,
  MeetingRoomView,
} from "@denser/contracts";
import { toast } from "@denser/design-system";
import { ref, type Ref } from "vue";
import { useQueryClient } from "@tanstack/vue-query";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";
import { applyJoinPolicy, buildJoinPolicyPatchInput } from "../lib/lobby-view.js";

export type MeetingRoomSettingsOptions = {
  meetingRoomId: ReadonlyRefOrGetter<ArtifactId>;
  room: ReadonlyRefOrGetter<MeetingRoomView | undefined>;
  isHost: ReadonlyRefOrGetter<boolean>;
  reloadRoom: () => Promise<void>;
};

type MeetingRoomPatchInput = Parameters<typeof apiClient.patchMeetingRoom>[1];

/**
 * The host-only room settings: capture toggles and join policy. Both are
 * optimistic versioned PATCHes sharing one helper: apply the optimistic
 * room, commit the server room on success, roll back and refetch on failure.
 */
export function useMeetingRoomSettings(options: MeetingRoomSettingsOptions) {
  const id = toReadonlyRef(options.meetingRoomId);
  const room = toReadonlyRef(options.room);
  const isHost = toReadonlyRef(options.isHost);
  const queryClient = useQueryClient();

  const captureSaving = ref(false);
  const joinPolicySaving = ref(false);

  async function patchRoomOptimistically(
    optimisticRoom: MeetingRoomView,
    input: MeetingRoomPatchInput,
    saving: Ref<boolean>,
    failureMessage: string,
  ): Promise<void> {
    const previous = room.value;
    if (!previous) return;
    queryClient.setQueryData(queryKeys.meetingRoom(id.value), optimisticRoom);
    saving.value = true;
    try {
      const { meetingRoom } = await apiClient.patchMeetingRoom(id.value, input);
      queryClient.setQueryData(queryKeys.meetingRoom(id.value), meetingRoom);
    } catch {
      queryClient.setQueryData(queryKeys.meetingRoom(id.value), previous);
      toast(failureMessage);
      await options.reloadRoom();
    } finally {
      saving.value = false;
    }
  }

  async function onCaptureUpdate(
    patch: Partial<{ recordSession: boolean; transcribe: boolean; generateNotes: boolean }>,
  ): Promise<void> {
    const current = room.value;
    if (!current || !isHost.value || captureSaving.value) return;
    const effective = { ...patch };
    if (
      effective.generateNotes === true &&
      effective.transcribe !== true &&
      current.transcribe !== true
    ) {
      effective.transcribe = true;
      toast("Transcribe switched on — notes are generated from the transcript.");
    } else if (
      effective.transcribe === false &&
      (effective.generateNotes ?? current.generateNotes) === true
    ) {
      effective.generateNotes = false;
      toast("Notes turned off too — they are generated from the transcript.");
    }
    await patchRoomOptimistically(
      { ...current, ...effective },
      { ...effective, version: current.version },
      captureSaving,
      "Couldn’t update capture settings",
    );
  }

  async function onJoinPolicyUpdate(patch: { joinPolicy: MeetingJoinPolicy }): Promise<void> {
    const current = room.value;
    if (!current || !isHost.value || joinPolicySaving.value) return;
    if (patch.joinPolicy === current.joinPolicy) return;
    await patchRoomOptimistically(
      applyJoinPolicy(current, patch.joinPolicy),
      buildJoinPolicyPatchInput(current.version, patch.joinPolicy),
      joinPolicySaving,
      "Couldn’t update join policy",
    );
  }

  return { captureSaving, joinPolicySaving, onCaptureUpdate, onJoinPolicyUpdate };
}
