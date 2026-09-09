import { apiClient } from "@/lib/api";
import { applyArtifactPatch, artifactPatchConflictVersion } from "@/lib/artifact-patch-conflict";
import { artifactsCollection, spacesCollection, upsertInCollection, upsertMany } from "@/lib/db";
import { patchWithVersionRetry } from "@/lib/patch-with-version-retry";
import { queryKeys } from "@/lib/query-keys";
import { toReadonlyRef, type ReadonlyRefOrGetter } from "@/lib/vue";
import { useWorkspacePresence } from "@/modules/presence/composables/useWorkspacePresence";
import type { SpaceGeneralView } from "@/modules/spaces";
import { applySpacePatch, invalidateSpaceProjections, useLiveSpace, useLiveSpacesInWindow } from "@/modules/spaces";
import { ApiError } from "@denser/api-client";
import type {
  ArtifactId,
  ArtifactSummary,
  PatchSpaceInput,
  SpaceId,
  SpacePreset,
  SpaceSummary,
  SpaceVisibility,
  UserId,
  WorkflowStageId
} from "@denser/contracts";
import { locationFromLegacySpaceId } from "@denser/contracts";
import { toast } from "@denser/design-system";
import { useMutation, useQuery, useQueryClient } from "@tanstack/vue-query";
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { messageFromApiBody } from "../lib/api-error-message";
import {
  neighborsOf,
  samePlace,
  thisSpaceArtifacts,
  thisSpaceChildSpaces,
  type PlaceNeighbors,
} from "../lib/planning";
import type { SpaceBackLink, SpaceContentView, SpaceMembersView } from "../types";

export function useSpaceSync(spaceId: ReadonlyRefOrGetter<SpaceId | undefined>) {
  const id = toReadonlyRef(spaceId);
  const queryClient = useQueryClient();
  const router = useRouter();
  const removingMemberId = ref<string | null>(null);

  const spaceQuery = useQuery({
    queryKey: computed(() => queryKeys.space(id.value ?? "")),
    enabled: computed(() => id.value != null),
    queryFn: async () => {
      const detail = await apiClient.getSpace(id.value!);
      upsertInCollection(spacesCollection, detail.space);
      upsertMany(spacesCollection, detail.childSpaces);
      upsertMany(artifactsCollection, detail.artifacts);
      return detail;
    },
  });

  const liveSpace = useLiveSpace(id);
  const liveChildSpaces = useLiveSpacesInWindow(
    computed(() => spaceQuery.data.value?.childSpaces ?? []),
  );
  const parentSpaceId = computed(
    () => liveSpace.value?.parentSpaceId ?? spaceQuery.data.value?.space.parentSpaceId ?? undefined,
  );
  const liveParent = useLiveSpace(parentSpaceId);

  const presenceRootId = computed((): SpaceId | null => {
    const data = spaceQuery.data.value;
    if (!data) return null;
    const space = liveSpace.value ?? data.space;
    if (space.rootSpaceId) return space.rootSpaceId;
    if (space.parentSpaceId == null && space.visibility === "private") return space.id;
    return null;
  });

  const { isUserOnline } = useWorkspacePresence(presenceRootId);

  const invalidateSpace = async (space?: Pick<SpaceSummary, "id" | "parentSpaceId">) => {
    if (!id.value && !space) return;
    const target = space ?? {
      id: id.value!,
      parentSpaceId: content.value?.space.parentSpaceId ?? null,
    };
    await invalidateSpaceProjections(queryClient, target);
  };

  const createSpaceMutation = useMutation({
    mutationFn: ({
      title,
      parentSpaceId,
      preset,
    }: {
      title: string;
      parentSpaceId: SpaceId;
      preset?: SpacePreset;
    }) => apiClient.createSpace({ title, parentSpaceId, ...(preset ? { preset } : {}) }),
    onSuccess: async ({ space }) => {
      await invalidateSpace();
      await router.push({ name: "space", params: { spaceId: space.id } });
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: (username: string) =>
      apiClient.addSpaceMember(id.value!, { username, role: "member" }),
    onSuccess: () => invalidateSpace(),
  });

  const removeMemberMutation = useMutation({
    mutationFn: async (memberUserId: UserId) => {
      removingMemberId.value = memberUserId;
      await apiClient.removeSpaceMember(id.value!, memberUserId);
    },
    onSettled: () => {
      removingMemberId.value = null;
    },
    onSuccess: () => invalidateSpace(),
  });

  const patchGeneralMutation = useMutation({
    mutationFn: (input: PatchSpaceInput) =>
      apiClient.patchSpace(id.value!, input),
    onSuccess: async ({ space }) => {
      applySpacePatch(space);
    },
  });

  const patchVisibilityMutation = useMutation({
    mutationFn: (visibility: SpaceVisibility) => apiClient.patchSpace(id.value!, { visibility }),
    onSuccess: async ({ space }) => {
      applySpacePatch(space);
      await invalidateSpaceProjections(queryClient, space);
    },
  });

  const view = computed(() => {
    if (!id.value) return { state: "error" as const, errorMessage: "Missing space id." };
    if (spaceQuery.isLoading.value) return { state: "loading" as const };
    if (spaceQuery.isError.value) {
      return { state: "error" as const, errorMessage: "Couldn’t load space." };
    }
    return { state: "ready" as const };
  });

  const detail = computed(() => spaceQuery.data.value);

  const assignableMembers = computed(
    () => detail.value?.assignableMembers ?? detail.value?.members ?? [],
  );

  const content = computed((): SpaceContentView | undefined => {
    const data = spaceQuery.data.value;
    if (!data) return undefined;
    const space = liveSpace.value ?? data.space;
    return {
      space,
      childSpaces: thisSpaceChildSpaces(liveChildSpaces.value),
      artifacts: thisSpaceArtifacts(space.id, data.artifacts),
    };
  });

  const backLink = computed((): SpaceBackLink | undefined => {
    const space = liveSpace.value ?? spaceQuery.data.value?.space;
    if (!space) return undefined;

    if (space.parentSpaceId) {
      const parent = liveParent.value;
      return {
        label: parent?.title ?? "Back",
        to: { name: "space", params: { spaceId: space.parentSpaceId } },
      };
    }

    return { label: "Home", to: { name: "home" } };
  });

  const generalView = computed((): SpaceGeneralView | undefined => {
    const data = spaceQuery.data.value;
    if (!data) return undefined;
    const space = liveSpace.value ?? data.space;
    return {
      title: space.title,
      icon: space.icon,
      visibility: space.visibility,
      timezone: space.timezone ?? null,
      allowedArtifactKinds: space.allowedArtifactKinds,
      allowedDocumentTypeIds: space.allowedDocumentTypeIds,
      defaultDocumentTypeId: space.defaultDocumentTypeId,
      availableDocumentTypes: data.documentTypes ?? [],
      canManage: data.canManage,
      isSaving: patchGeneralMutation.isPending.value,
    };
  });

  const membersView = computed((): SpaceMembersView | undefined => {
    const data = spaceQuery.data.value;
    if (!data) return undefined;
    const space = liveSpace.value ?? data.space;
    return {
      members: data.members.map((member) => ({
        ...member,
        online: presenceRootId.value ? isUserOnline(member.userId) : undefined,
      })),
      canManage: data.canManage,
      isNested: space.parentSpaceId != null,
      visibility: space.visibility,
      isUpdatingVisibility: patchVisibilityMutation.isPending.value,
      isAddingMember: addMemberMutation.isPending.value,
      removingMemberId: removingMemberId.value,
    };
  });

  const startSprintMutation = useMutation({
    mutationFn: () => apiClient.startSprint(id.value!),
    onSuccess: async ({ space }) => {
      applySpacePatch(space);
      await invalidateSpace(space);
    },
  });

  const completeSprintMutation = useMutation({
    mutationFn: () => apiClient.completeSprint(id.value!),
    onSuccess: async ({ space }) => {
      applySpacePatch(space);
      await invalidateSpace(space);
    },
  });

  function findPlanningArtifact(artifactId: ArtifactId) {
    return spaceQuery.data.value?.artifacts.find((artifact) => artifact.id === artifactId);
  }

  function orderedIds(filter: (artifact: ArtifactSummary) => boolean) {
    return (spaceQuery.data.value?.artifacts ?? [])
      .filter((artifact) => artifact.kind === "document" && filter(artifact))
      .slice()
      .sort(
        (left, right) =>
          (left.rank ?? 0) - (right.rank ?? 0) || left.title.localeCompare(right.title),
      )
      .map((artifact) => artifact.id);
  }

  function skipUnchangedPlace(
    artifact: NonNullable<ReturnType<typeof findPlanningArtifact>>,
    listIds: readonly string[],
    next: PlaceNeighbors,
  ) {
    return samePlace(neighborsOf(listIds, artifact.id), next);
  }

  async function moveDocument(
    payload: { artifactId: ArtifactId; toSpaceId: SpaceId } & PlaceNeighbors,
  ) {
    const artifact = findPlanningArtifact(payload.artifactId);
    if (!artifact || artifact.kind !== "document") return false;
    if (
      artifact.spaceId === payload.toSpaceId &&
      skipUnchangedPlace(
        artifact,
        orderedIds((entry) => entry.spaceId === payload.toSpaceId),
        payload,
      )
    ) {
      return true;
    }

    const updated = await patchWithVersionRetry({
      version: artifact.version,
      patch: async (version) => {
        const { document } = await apiClient.patchDocument(payload.artifactId, {
          ...locationFromLegacySpaceId(payload.toSpaceId),
          afterId: payload.afterId as ArtifactId | null,
          beforeId: payload.beforeId as ArtifactId | null,
          version,
        });
        applyArtifactPatch(document);
        return document;
      },
      onConflict: artifactPatchConflictVersion,
      onFailure: () => toast("Couldn’t move document"),
    });

    await invalidateSpace();
    return updated != null;
  }

  async function transitionDocument(
    payload: { artifactId: ArtifactId; stageId: WorkflowStageId } & PlaceNeighbors,
  ) {
    const artifact = findPlanningArtifact(payload.artifactId);
    if (!artifact || artifact.kind !== "document") return false;
    if (
      artifact.stageId === payload.stageId &&
      skipUnchangedPlace(
        artifact,
        orderedIds((entry) => entry.stageId === payload.stageId),
        payload,
      )
    ) {
      return true;
    }

    const updated = await patchWithVersionRetry({
      version: artifact.version,
      patch: async (version) => {
        const { document } = await apiClient.patchDocument(payload.artifactId, {
          stageId: payload.stageId,
          afterId: payload.afterId as ArtifactId | null,
          beforeId: payload.beforeId as ArtifactId | null,
          version,
        });
        applyArtifactPatch(document);
        return document;
      },
      onConflict: artifactPatchConflictVersion,
      onFailure: (error) => {
        toast.error(
          error instanceof ApiError ? messageFromApiBody(error.body) : "Couldn’t update stage",
        );
      },
    });

    await invalidateSpace();
    return updated != null;
  }

  return {
    view,
    content,
    backLink,
    detail,
    assignableMembers,
    generalView,
    membersView,
    reload: () => spaceQuery.refetch(),
    createSpace: (title: string, parentSpaceId?: SpaceId | null, preset?: SpacePreset) =>
      createSpaceMutation.mutateAsync({
        title,
        parentSpaceId: parentSpaceId ?? id.value!,
        preset,
      }),
    addMember: (username: string) => addMemberMutation.mutateAsync(username),
    removeMember: (memberUserId: UserId) => removeMemberMutation.mutateAsync(memberUserId),
    updateGeneral: (input: PatchSpaceInput) =>
      patchGeneralMutation.mutateAsync(input),
    updateVisibility: (visibility: SpaceVisibility) =>
      patchVisibilityMutation.mutateAsync(visibility),
    openSpace: (nextSpaceId: string) =>
      router.push({ name: "space", params: { spaceId: nextSpaceId } }),
    startSprint: () => startSprintMutation.mutateAsync(),
    completeSprint: () => completeSprintMutation.mutateAsync(),
    isStartingSprint: computed(() => startSprintMutation.isPending.value),
    isCompletingSprint: computed(() => completeSprintMutation.isPending.value),
    moveDocument,
    transitionDocument,
  };
}
