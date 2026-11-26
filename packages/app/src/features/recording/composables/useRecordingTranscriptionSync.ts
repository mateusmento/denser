import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  ArtifactId,
  RecordingTranscription,
  RecordingView,
  TranscriptionStatus,
} from "@denser/contracts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed } from "vue";
import type { RecordingTranscriptPanelView } from "../types";

const PENDING_POLL_MS = 2_000;

function toPanelState(
  status: TranscriptionStatus,
): Exclude<RecordingTranscriptPanelView["state"], "loading" | "error"> {
  return status;
}

export function useRecordingTranscriptionSync(
  recordingId: ReadonlyRefOrGetter<ArtifactId | null | undefined>,
  canRequest: ReadonlyRefOrGetter<boolean> = () => true,
) {
  const id = toReadonlyRef(recordingId);
  const canRequestRef = toReadonlyRef(canRequest);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: computed(() => queryKeys.recordingTranscription(id.value ?? "")),
    enabled: computed(() => Boolean(id.value)),
    queryFn: async () => {
      const value = id.value;
      if (!value) throw new Error("missing recording id");
      const { transcription } = await apiClient.getRecordingTranscription(value);
      return transcription;
    },
    refetchInterval: (q) => (q.state.data?.status === "pending" ? PENDING_POLL_MS : false),
    retry: false,
  });

  const requestMutation = useMutation({
    mutationFn: async (force: boolean) => {
      const value = id.value;
      if (!value) throw new Error("missing recording id");
      const { transcription } = await apiClient.requestRecordingTranscription(value, {
        regenerate: force,
      });
      return transcription;
    },
    onSuccess: (transcription) => {
      const value = id.value;
      if (!value) return;
      queryClient.setQueryData<RecordingTranscription>(
        queryKeys.recordingTranscription(value),
        transcription,
      );
      queryClient.setQueryData<RecordingView>(queryKeys.recording(value), (prev) =>
        prev ? { ...prev, transcription } : prev,
      );
    },
  });

  const view = computed((): RecordingTranscriptPanelView => {
    const requesting = requestMutation.isPending.value;
    const base = {
      canRequest: canRequestRef.value,
      requesting,
      segments: [] as RecordingTranscriptPanelView["segments"],
    };

    if (!id.value) {
      return { ...base, state: "none" };
    }
    if (query.isPending.value) {
      return { ...base, state: "loading" };
    }
    if (query.isError.value) {
      return {
        ...base,
        state: "error",
        errorMessage: "Couldn’t load transcript.",
      };
    }

    const transcription = query.data.value;
    if (!transcription) {
      return { ...base, state: "none" };
    }

    return {
      ...base,
      state: toPanelState(transcription.status),
      segments: transcription.segments,
      errorMessage:
        transcription.status === "failed" ? "Transcription failed. You can try again." : undefined,
    };
  });

  function request(force = false) {
    if (!canRequestRef.value || requestMutation.isPending.value) return;
    requestMutation.mutate(force);
  }

  return {
    view,
    request,
    reload: () => query.refetch(),
  };
}
