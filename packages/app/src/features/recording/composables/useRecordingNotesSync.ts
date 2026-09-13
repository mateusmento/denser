import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type {
  ArtifactId,
  GetRecordingNotesResponse,
  NotesGenerateStatus,
  TranscriptionId,
} from "@denser/contracts";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed, watch } from "vue";
import type { RecordingNotesPanelView } from "../notes-types";
import { fetchDocumentQueryData } from "@/features/document/lib/document-query";

const PENDING_POLL_MS = 2_000;

function toPanelState(
  status: NotesGenerateStatus | null,
  hasNotes: boolean,
): RecordingNotesPanelView["state"] {
  if (!hasNotes) return "idle";
  if (status === "pending") return "pending";
  if (status === "failed") return "failed";
  if (status === "ready") return "ready";
  return "idle";
}

export function useRecordingNotesSync(
  recordingId: ReadonlyRefOrGetter<ArtifactId | null | undefined>,
  options: {
    transcriptionId: ReadonlyRefOrGetter<TranscriptionId | null | undefined>;
    transcriptReady: ReadonlyRefOrGetter<boolean>;
    canGenerate: ReadonlyRefOrGetter<boolean>;
  },
) {
  const id = toReadonlyRef(recordingId);
  const transcriptionId = toReadonlyRef(options.transcriptionId);
  const transcriptReady = toReadonlyRef(options.transcriptReady);
  const canGenerateRef = toReadonlyRef(options.canGenerate);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: computed(() => queryKeys.recordingNotes(id.value ?? "")),
    enabled: computed(() => Boolean(id.value)),
    queryFn: async () => {
      const value = id.value;
      if (!value) throw new Error("missing recording id");
      const { notes } = await apiClient.getRecordingNotes(value);
      return notes;
    },
    refetchInterval: (q) => (q.state.data?.status === "pending" ? PENDING_POLL_MS : false),
    retry: false,
  });

  const generateMutation = useMutation({
    mutationFn: async () => {
      const value = id.value;
      const transcription = transcriptionId.value;
      if (!value || !transcription) throw new Error("missing recording or transcription");
      const existingId = query.data.value?.notesArtifactId;
      return apiClient.generateNotes({
        transcriptionId: transcription,
        hostArtifactId: value,
        ...(existingId ? { notesArtifactId: existingId } : {}),
      });
    },
    onSuccess: (result) => {
      const value = id.value;
      if (!value) return;
      const previous = query.data.value;
      queryClient.setQueryData(queryKeys.recordingNotes(value), {
        notesArtifactId: result.notesArtifactId,
        status: result.status,
        title: previous?.title ?? "Meeting notes",
      } satisfies NonNullable<GetRecordingNotesResponse["notes"]>);
    },
  });

  watch(
    () => query.data.value?.status,
    async (status, previous) => {
      if (status !== "ready" || previous === "ready") return;
      const notesId = query.data.value?.notesArtifactId;
      if (!notesId) return;
      await queryClient.invalidateQueries({ queryKey: queryKeys.document(notesId) });
      try {
        await fetchDocumentQueryData(notesId);
      } catch {
        // Document may not be open; invalidate is enough for the next open.
      }
    },
  );

  const view = computed((): RecordingNotesPanelView => {
    const generating = generateMutation.isPending.value;
    const canGenerate = canGenerateRef.value && transcriptReady.value;

    if (!id.value) {
      return {
        state: "idle",
        canGenerate: false,
        generating,
        notesArtifactId: null,
        title: null,
      };
    }
    if (query.isPending.value) {
      return {
        state: "loading",
        canGenerate,
        generating,
        notesArtifactId: null,
        title: null,
      };
    }
    if (query.isError.value) {
      return {
        state: "error",
        canGenerate,
        generating,
        notesArtifactId: null,
        title: null,
        errorMessage: "Couldn’t load notes.",
      };
    }

    const notes = query.data.value;
    return {
      state: toPanelState(notes?.status ?? null, Boolean(notes)),
      canGenerate,
      generating,
      notesArtifactId: notes?.notesArtifactId ?? null,
      title: notes?.title ?? null,
      errorMessage:
        notes?.status === "failed" ? "Notes generation failed. You can try again." : undefined,
    };
  });

  function generate() {
    if (!canGenerateRef.value || !transcriptReady.value || generateMutation.isPending.value) {
      return;
    }
    generateMutation.mutate();
  }

  return {
    view,
    generate,
    regenerate: generate,
    reload: () => query.refetch(),
  };
}
