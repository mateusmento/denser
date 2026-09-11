import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { ArtifactId, ClientId, CommentDto } from "@denser/contracts";
import { formatMediaTime } from "@/modules/media";
import { paragraphDoc } from "@/modules/rich-text";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed, ref, type Ref } from "vue";
import type { RecordingCommentsPanelView } from "../types";

function toItem(comment: CommentDto) {
  return {
    id: comment.id,
    authorName: comment.author.name,
    displayContent: comment.displayContent,
    createdAt: comment.createdAt,
    timeOffsetMs: comment.timeOffsetMs,
  };
}

export function useRecordingCommentsSync(
  recordingId: ReadonlyRefOrGetter<ArtifactId | null | undefined>,
  options: {
    /** Current player time in seconds (for stamp-at-playhead). */
    playheadSeconds?: ReadonlyRefOrGetter<number>;
  } = {},
) {
  const id = toReadonlyRef(recordingId);
  const playheadSeconds = toReadonlyRef(options.playheadSeconds ?? (() => 0));
  const draft = ref("");
  const stampAtPlayhead = ref(true);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: computed(() => queryKeys.recordingComments(id.value ?? "")),
    enabled: computed(() => Boolean(id.value)),
    queryFn: async () => {
      const value = id.value;
      if (!value) throw new Error("missing recording id");
      const { comments } = await apiClient.listComments({
        parentKind: "recording",
        parentId: value,
      });
      return comments;
    },
  });

  const postMutation = useMutation({
    mutationFn: async (input: { text: string; timeOffsetMs?: number }) => {
      const value = id.value;
      if (!value) throw new Error("missing recording id");
      const { comment } = await apiClient.postComment({
        parentKind: "recording",
        parentId: value,
        body: paragraphDoc(input.text.trim()),
        clientId: crypto.randomUUID() as ClientId,
        ...(input.timeOffsetMs != null ? { timeOffsetMs: input.timeOffsetMs } : {}),
      });
      return comment;
    },
    onSuccess: (comment) => {
      const key = queryKeys.recordingComments(id.value ?? "");
      queryClient.setQueryData<CommentDto[]>(key, (prev) => [...(prev ?? []), comment]);
      draft.value = "";
    },
  });

  const view = computed((): RecordingCommentsPanelView => {
    const trimmed = draft.value.trim();
    const base = {
      draft: draft.value,
      canCompose: true,
      canPost: trimmed.length > 0 && !postMutation.isPending.value,
      posting: postMutation.isPending.value,
      stampAtPlayhead: stampAtPlayhead.value,
      playheadLabel: formatMediaTime(playheadSeconds.value),
    };

    if (!id.value) {
      return {
        ...base,
        state: "idle",
        comments: [],
      };
    }
    if (query.isPending.value) {
      return { ...base, state: "loading", comments: [] };
    }
    if (query.isError.value) {
      return {
        ...base,
        state: "error",
        comments: [],
        errorMessage: "Couldn’t load comments.",
      };
    }
    return {
      ...base,
      state: "ready",
      comments: (query.data.value ?? []).map(toItem),
    };
  });

  function post() {
    const text = draft.value.trim();
    if (!text || postMutation.isPending.value) return;
    const timeOffsetMs = stampAtPlayhead.value
      ? Math.max(0, Math.round(playheadSeconds.value * 1000))
      : undefined;
    postMutation.mutate({ text, ...(timeOffsetMs != null ? { timeOffsetMs } : {}) });
  }

  return {
    view,
    draft,
    stampAtPlayhead: stampAtPlayhead as Ref<boolean>,
    post,
    reload: () => query.refetch(),
  };
}
