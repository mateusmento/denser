import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";
import { apiClient } from "@/lib/api";
import { artifactsCollection, upsertInCollection } from "@/lib/db";
import { queryKeys } from "@/lib/query-keys";
import { ApiError } from "@denser/api-client";
import type { ArtifactId, ReactionAggregateDto, RecordingView } from "@denser/contracts";
import { useQuery, useQueryClient } from "@tanstack/vue-query";
import { omit } from "remeda";
import { computed, ref } from "vue";
import { toggleReactionOptimistic } from "@/features/conversation/lib/reaction-cache";
import type { RecordingReactionView, RecordingWatchSurfaceView } from "../types";

const RECORDING_MEDIA_KEYS = [
  "mimeType",
  "originalFilename",
  "byteSize",
  "recordedAt",
  "recordedBy",
  "url",
] as const;

function toReactionViews(
  reactions: readonly ReactionAggregateDto[] | undefined,
): RecordingReactionView[] {
  return (reactions ?? []).map((reaction) => ({
    emoji: reaction.emoji,
    count: reaction.count,
    mine: reaction.reactedByMe,
  }));
}

function cacheRecordingSummary(recording: RecordingView) {
  upsertInCollection(
    artifactsCollection,
    omit(recording, [...RECORDING_MEDIA_KEYS, "reactions"]),
  );
}

export function useRecordingSync(recordingId: ReadonlyRefOrGetter<ArtifactId | null | undefined>) {
  const id = toReadonlyRef(recordingId);
  const queryClient = useQueryClient();
  const pendingEmoji = ref<string | null>(null);

  const query = useQuery({
    queryKey: computed(() => queryKeys.recording(id.value ?? "")),
    enabled: computed(() => Boolean(id.value)),
    queryFn: async () => {
      const value = id.value;
      if (!value) throw new Error("missing recording id");
      const { recording } = await apiClient.getRecording(value);
      cacheRecordingSummary(recording);
      return recording;
    },
    retry: false,
  });

  const view = computed((): RecordingWatchSurfaceView => {
    if (!id.value) {
      return { state: "not_found", errorMessage: "Recording not found." };
    }
    if (query.isPending.value) return { state: "loading" };
    if (query.isError.value) {
      const error = query.error.value;
      if (error instanceof ApiError && error.status === 404) {
        return { state: "not_found", errorMessage: "This recording is unavailable." };
      }
      return {
        state: "error",
        errorMessage: "Couldn’t open this recording.",
      };
    }
    const recording = query.data.value;
    if (!recording) {
      return { state: "not_found", errorMessage: "This recording is unavailable." };
    }
    return {
      state: "ready",
      title: recording.title || "Recording",
      url: recording.url,
      reactions: toReactionViews(recording.reactions),
    };
  });

  async function toggleReaction(emoji: string) {
    const value = id.value;
    const current = query.data.value;
    if (!value || !current || pendingEmoji.value) return;

    pendingEmoji.value = emoji;
    const previous = current;
    const nextReactions = toggleReactionOptimistic(current.reactions, emoji);
    queryClient.setQueryData<RecordingView>(queryKeys.recording(value), {
      ...current,
      reactions: nextReactions,
    });

    try {
      const response = await apiClient.toggleRecordingReaction(value, { emoji });
      queryClient.setQueryData<RecordingView>(queryKeys.recording(value), {
        ...current,
        reactions: response.reactions,
      });
    } catch (error) {
      queryClient.setQueryData<RecordingView>(queryKeys.recording(value), previous);
      throw error;
    } finally {
      pendingEmoji.value = null;
    }
  }

  return {
    view,
    recording: computed(() => query.data.value),
    reload: () => query.refetch(),
    toggleReaction,
  };
}
