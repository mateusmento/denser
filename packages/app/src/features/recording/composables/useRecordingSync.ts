import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";
import { apiClient } from "@/lib/api";
import { artifactsCollection, upsertInCollection } from "@/lib/db";
import { queryKeys } from "@/lib/query-keys";
import { ApiError } from "@denser/api-client";
import type { ArtifactId, RecordingView } from "@denser/contracts";
import { useQuery } from "@tanstack/vue-query";
import { omit } from "remeda";
import { computed } from "vue";
import type { RecordingWatchSurfaceView } from "../types";

const RECORDING_MEDIA_KEYS = [
  "mimeType",
  "originalFilename",
  "byteSize",
  "recordedAt",
  "recordedBy",
  "url",
] as const;

function cacheRecordingSummary(recording: RecordingView) {
  upsertInCollection(artifactsCollection, omit(recording, [...RECORDING_MEDIA_KEYS]));
}

export function useRecordingSync(recordingId: ReadonlyRefOrGetter<ArtifactId | null | undefined>) {
  const id = toReadonlyRef(recordingId);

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
    };
  });

  return {
    view,
    recording: computed(() => query.data.value),
    reload: () => query.refetch(),
  };
}
