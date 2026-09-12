import type { SpaceId, SpacePreset } from "@denser/contracts";
import { toast } from "@denser/design-system";
import { useQueryClient } from "@tanstack/vue-query";
import { useRouter } from "vue-router";
import { apiClient } from "@/lib/api";
import { artifactsCollection, upsertInCollection } from "@/lib/db";
import { queryKeys } from "@/lib/query-keys";
import { prompt } from "@/lib/dialog";
import { useActiveTabHost } from "@/features/shell/composables/useActiveTabHost";
import { useSpaceTabsStore } from "@/features/shell/composables/useSpaceTabsStore";
import type { WorkspaceCreateAction } from "../types";
import { useArtifactPeekHost } from "./useArtifactPeekHost";
import { useWorkspaceRecordingCapture } from "./useWorkspaceRecordingCapture";

type CreateSpace = (
  title: string,
  spaceId?: SpaceId | null,
  preset?: SpacePreset,
) => Promise<unknown>;

const SPACE_PROMPTS: Record<
  Extract<WorkspaceCreateAction, "folder" | "project" | "scrum">,
  { title: string; label: string; placeholder: string }
> = {
  folder: { title: "New folder", label: "Folder name", placeholder: "Notes" },
  project: { title: "New project", label: "Project name", placeholder: "Launch" },
  scrum: { title: "New Scrum project", label: "Project name", placeholder: "Launch" },
};

const PRESET_BY_ACTION: Record<"folder" | "project" | "scrum", SpacePreset> = {
  folder: "folder",
  project: "project",
  scrum: "scrum",
};

export function useWorkspaceCreateActions(createSpace: CreateSpace) {
  const { openPeek } = useArtifactPeekHost();
  const { openRecordingCapture } = useWorkspaceRecordingCapture();
  const queryClient = useQueryClient();
  const router = useRouter();
  const spaceTabs = useSpaceTabsStore();
  const { setActiveTabHost } = useActiveTabHost();

  async function onCreate(action: WorkspaceCreateAction, spaceId?: SpaceId | null) {
    if (action === "folder" || action === "project" || action === "scrum") {
      const copy = SPACE_PROMPTS[action];
      const title = await prompt({
        title: copy.title,
        label: copy.label,
        placeholder: copy.placeholder,
        confirmLabel: "Create",
      });
      if (!title?.trim()) return;
      await createSpace(title.trim(), spaceId, PRESET_BY_ACTION[action]);
      return;
    }

    if (action === "document") {
      openPeek("document", spaceId);
      return;
    }

    if (action === "conversation") {
      openPeek("conversation", spaceId);
      return;
    }

    if (action === "recording") {
      if (!spaceId) {
        toast("Open a space to create a Recording");
        return;
      }
      openRecordingCapture(spaceId);
      return;
    }

    if (action === "meeting_room") {
      if (!spaceId) {
        toast("Open a space to create a Meeting room");
        return;
      }
      const title = await prompt({
        title: "New meeting room",
        label: "Room name",
        placeholder: "Standup",
        confirmLabel: "Create",
      });
      if (!title?.trim()) return;
      try {
        const { meetingRoom } = await apiClient.createMeetingRoom({
          title: title.trim(),
          locationKind: "space",
          locationId: spaceId,
        });
        upsertInCollection(artifactsCollection, meetingRoom);
        await queryClient.invalidateQueries({ queryKey: queryKeys.space(spaceId) });
        setActiveTabHost(spaceId);
        spaceTabs.addArtifactTab(spaceId, { id: meetingRoom.id, kind: "meeting_room" });
        await router.push({
          name: "meeting_room",
          params: { meetingRoomId: meetingRoom.id },
        });
      } catch {
        toast("Couldn’t create meeting room");
      }
    }
  }

  return { onCreate };
}

export { useArtifactPeekHost } from "./useArtifactPeekHost.js";
export { useWorkspaceRecordingCapture } from "./useWorkspaceRecordingCapture.js";
