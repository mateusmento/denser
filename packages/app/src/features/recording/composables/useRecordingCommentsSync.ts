import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import type { ArtifactId, ClientId, CommentDto } from "@denser/contracts";
import { paragraphDoc } from "@/modules/rich-text";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed, ref } from "vue";
import type { RecordingCommentsPanelView } from "../types";

function toItem(comment: CommentDto) {
  return {
    id: comment.id,
    authorName: comment.author.name,
    displayContent: comment.displayContent,
    createdAt: comment.createdAt,
  };
}

export function useRecordingCommentsSync(
  recordingId: ReadonlyRefOrGetter<ArtifactId | null | undefined>,
) {
  const id = toReadonlyRef(recordingId);
  const draft = ref("");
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
    mutationFn: async (text: string) => {
      const value = id.value;
      if (!value) throw new Error("missing recording id");
      const { comment } = await apiClient.postComment({
        parentKind: "recording",
        parentId: value,
        body: paragraphDoc(text.trim()),
        clientId: crypto.randomUUID() as ClientId,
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
    postMutation.mutate(text);
  }

  return {
    view,
    draft,
    post,
    reload: () => query.refetch(),
  };
}
