import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { ApiError } from "@denser/api-client";
import { useQuery } from "@tanstack/vue-query";
import { computed } from "vue";
import type { PublicShareContentView, PublicShareSurfaceView } from "../types";

export function usePublicShareSync(token: ReadonlyRefOrGetter<string | undefined>) {
  const shareToken = toReadonlyRef(token);

  const query = useQuery({
    queryKey: computed(() => queryKeys.publicShare(shareToken.value ?? "")),
    enabled: computed(() => Boolean(shareToken.value)),
    queryFn: async () => {
      const value = shareToken.value;
      if (!value) throw new Error("missing token");
      return apiClient.resolvePublicShare(value);
    },
    retry: false,
  });

  const view = computed((): PublicShareSurfaceView => {
    if (!shareToken.value) {
      return { state: "not_found", errorMessage: "This link is invalid." };
    }
    if (query.isPending.value) return { state: "loading" };
    if (query.isError.value) {
      const error = query.error.value;
      if (error instanceof ApiError && error.status === 404) {
        return { state: "not_found", errorMessage: "This link is unavailable." };
      }
      return {
        state: "error",
        errorMessage: "Couldn’t open this shared link.",
      };
    }
    return { state: "ready" };
  });

  const content = computed((): PublicShareContentView | undefined => {
    if (!query.data.value) return undefined;
    return { payload: query.data.value };
  });

  return {
    view,
    content,
    reload: () => query.refetch(),
  };
}
