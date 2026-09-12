import type { ArtifactId, SpaceId } from "@denser/contracts";
import { useQuery } from "@tanstack/vue-query";
import { computed } from "vue";
import { useRoute } from "vue-router";
import { apiClient } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import {
  documentQueryKey,
  fetchDocumentQueryData,
  readDocumentFromQueryData,
} from "@/features/document/lib/document-query";
import { resolveSpaceTabHostId } from "../lib/space-tabs";
import { useActiveTabHost } from "./useActiveTabHost";

/** Space whose tab bar is active (This Space + working tabs). */
export function useSpaceTabHostId() {
  const route = useRoute();
  const { activeTabHostId } = useActiveTabHost();

  const routeSpaceId = computed(() => route.params.spaceId as SpaceId | undefined);
  const activeDocumentId = computed(() => route.params.documentId as ArtifactId | undefined);
  const activeConversationId = computed(
    () => route.params.conversationId as ArtifactId | undefined,
  );
  const activeRecordingId = computed(() => route.params.recordingId as ArtifactId | undefined);
  const activeMeetingRoomId = computed(
    () => route.params.meetingRoomId as ArtifactId | undefined,
  );

  const documentQuery = useQuery({
    queryKey: computed(() => documentQueryKey(activeDocumentId.value)),
    enabled: computed(() => activeDocumentId.value != null),
    queryFn: () => fetchDocumentQueryData(activeDocumentId.value!),
  });

  const conversationQuery = useQuery({
    queryKey: computed(() => queryKeys.conversation(activeConversationId.value ?? "")),
    enabled: computed(() => activeConversationId.value != null),
    queryFn: async () => {
      const { conversation } = await apiClient.getConversation(activeConversationId.value!);
      return conversation;
    },
  });

  const recordingQuery = useQuery({
    queryKey: computed(() => queryKeys.recording(activeRecordingId.value ?? "")),
    enabled: computed(() => activeRecordingId.value != null),
    queryFn: async () => {
      const { recording } = await apiClient.getRecording(activeRecordingId.value!);
      return recording;
    },
  });

  const meetingRoomQuery = useQuery({
    queryKey: computed(() => queryKeys.meetingRoom(activeMeetingRoomId.value ?? "")),
    enabled: computed(() => activeMeetingRoomId.value != null),
    queryFn: async () => {
      const { meetingRoom } = await apiClient.getMeetingRoom(activeMeetingRoomId.value!);
      return meetingRoom;
    },
  });

  const hostSpaceId = computed((): SpaceId | undefined => {
    return resolveSpaceTabHostId({
      routeName: route.name,
      routeSpaceId: routeSpaceId.value,
      activeTabHostId: activeTabHostId.value,
      documentSpaceId: readDocumentFromQueryData(documentQuery.data.value)?.spaceId,
      conversationSpaceId: conversationQuery.data.value?.spaceId,
      conversationRootSpaceId: conversationQuery.data.value?.rootSpaceId,
      conversationKind: conversationQuery.data.value?.conversationKind,
      recordingSpaceId: recordingQuery.data.value?.spaceId,
      meetingRoomSpaceId: meetingRoomQuery.data.value?.spaceId,
    });
  });

  return {
    hostSpaceId,
    routeSpaceId,
    activeDocumentId,
    activeConversationId,
    activeRecordingId,
    activeMeetingRoomId,
    documentQuery,
    conversationQuery,
    recordingQuery,
    meetingRoomQuery,
  };
}
