import type { SpaceId, UserId } from "@denser/contracts";
import {
  WORKSPACE_PRESENCE_EVENT,
  WORKSPACE_PRESENCE_PULSE_EVENT,
  WORKSPACE_PRESENCE_SNAPSHOT_EVENT,
  WORKSPACE_PRESENCE_STOP_EVENT,
  WORKSPACE_PRESENCE_SUBSCRIBE_EVENT,
  WORKSPACE_PRESENCE_UNSUBSCRIBE_EVENT,
  WorkspacePresenceRootInput,
} from "@denser/contracts";
import { getPort } from "../../ports/container.js";
import type { DenserServer, DenserSocket } from "../../realtime/attach.js";
import { workspacePresenceRoom } from "../../realtime/rooms.js";

export type WorkspaceAccess = (userId: UserId, rootSpaceId: SpaceId) => Promise<boolean>;

export type WorkspacePresenceHandlerDeps = {
  canAccessWorkspace: WorkspaceAccess;
};

type WorkspacePresenceSocketData = DenserSocket["data"] & {
  workspacePresenceRootSpaceId?: SpaceId;
};

function asWorkspacePresenceSocket(
  socket: DenserSocket,
): DenserSocket & { data: WorkspacePresenceSocketData } {
  return socket as DenserSocket & { data: WorkspacePresenceSocketData };
}

/**
 * Workspace presence (who is online in a root space), keyed by rootSpaceId.
 * Home is domains/spaces: the presence is about a space, not a conversation.
 */
export function registerWorkspacePresenceHandlers(
  io: DenserServer,
  socket: DenserSocket,
  deps: WorkspacePresenceHandlerDeps,
): void {
  const presenceStore = getPort("presenceStore");
  const presenceSocket = asWorkspacePresenceSocket(socket);

  async function leaveWorkspacePresence(rootSpaceId: SpaceId): Promise<void> {
    const userId = presenceSocket.data.userId as UserId;
    presenceSocket.leave(workspacePresenceRoom(rootSpaceId));
    const { becameOffline } = await presenceStore.leaveWorkspace({
      rootSpaceId,
      userId,
      socketId: presenceSocket.id,
    });
    if (becameOffline) {
      io.to(workspacePresenceRoom(rootSpaceId)).emit(WORKSPACE_PRESENCE_EVENT, {
        rootSpaceId,
        userId,
        online: false,
      });
    }
  }

  presenceSocket.on(WORKSPACE_PRESENCE_SUBSCRIBE_EVENT, async (body) => {
    const parsed = WorkspacePresenceRootInput.safeParse(body);
    if (!parsed.success) return;
    const userId = presenceSocket.data.userId as UserId;
    const { rootSpaceId } = parsed.data;
    if (!(await deps.canAccessWorkspace(userId, rootSpaceId))) return;

    const prev = presenceSocket.data.workspacePresenceRootSpaceId;
    if (prev && prev !== rootSpaceId) {
      await leaveWorkspacePresence(prev);
    }

    await presenceSocket.join(workspacePresenceRoom(rootSpaceId));
    presenceSocket.data.workspacePresenceRootSpaceId = rootSpaceId;

    presenceSocket.emit(WORKSPACE_PRESENCE_SNAPSHOT_EVENT, {
      rootSpaceId,
      userIds: await presenceStore.listWorkspaceOnline(rootSpaceId),
    });
  });

  presenceSocket.on(WORKSPACE_PRESENCE_UNSUBSCRIBE_EVENT, async (body) => {
    const parsed = WorkspacePresenceRootInput.safeParse(body);
    if (!parsed.success) return;
    const { rootSpaceId } = parsed.data;
    await leaveWorkspacePresence(rootSpaceId);
    if (presenceSocket.data.workspacePresenceRootSpaceId === rootSpaceId) {
      delete presenceSocket.data.workspacePresenceRootSpaceId;
    }
  });

  presenceSocket.on(WORKSPACE_PRESENCE_PULSE_EVENT, async (body) => {
    const parsed = WorkspacePresenceRootInput.safeParse(body);
    if (!parsed.success) return;
    const userId = presenceSocket.data.userId as UserId;
    const { rootSpaceId } = parsed.data;
    if (!(await deps.canAccessWorkspace(userId, rootSpaceId))) return;

    await presenceSocket.join(workspacePresenceRoom(rootSpaceId));
    presenceSocket.data.workspacePresenceRootSpaceId = rootSpaceId;
    const { becameOnline } = await presenceStore.pulseWorkspace({
      rootSpaceId,
      userId,
      socketId: presenceSocket.id,
    });
    if (becameOnline) {
      presenceSocket.to(workspacePresenceRoom(rootSpaceId)).emit(WORKSPACE_PRESENCE_EVENT, {
        rootSpaceId,
        userId,
        online: true,
      });
    }
  });

  presenceSocket.on(WORKSPACE_PRESENCE_STOP_EVENT, async (body) => {
    const parsed = WorkspacePresenceRootInput.safeParse(body);
    if (!parsed.success) return;
    const { rootSpaceId } = parsed.data;
    await leaveWorkspacePresence(rootSpaceId);
    if (presenceSocket.data.workspacePresenceRootSpaceId === rootSpaceId) {
      delete presenceSocket.data.workspacePresenceRootSpaceId;
    }
  });

  presenceSocket.on("disconnect", async () => {
    const rootSpaceId = presenceSocket.data.workspacePresenceRootSpaceId;
    if (rootSpaceId) {
      await leaveWorkspacePresence(rootSpaceId);
      delete presenceSocket.data.workspacePresenceRootSpaceId;
    }
  });
}
