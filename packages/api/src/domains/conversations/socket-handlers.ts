import type { ArtifactId, UserId } from "@denser/contracts";
import {
  CONVERSATION_PRESENCE_EVENT,
  CONVERSATION_PRESENCE_PULSE_EVENT,
  CONVERSATION_PRESENCE_STOP_EVENT,
  CONVERSATION_SUBSCRIBE_EVENT,
  CONVERSATION_UNSUBSCRIBE_EVENT,
  ConversationPresencePulseInput,
  ConversationSubscribeInput,
  EMIT_TYPING_EVENT,
  EmitTypingInput,
  TYPING_EVENT,
  TYPING_TTL_MS,
} from "@denser/contracts";
import { getPort } from "../../ports/container.js";
import type { DenserServer, DenserSocket } from "../../realtime/attach.js";
import { conversationRoom } from "../../realtime/rooms.js";

export type ConversationAccess = (
  userId: UserId,
  conversationId: ArtifactId,
) => Promise<boolean>;

export type ConversationHandlerDeps = {
  canAccessConversation: ConversationAccess;
};

type ConversationSocketData = DenserSocket["data"] & {
  subscribedConversations?: Set<ArtifactId>;
  viewingConversations?: Set<ArtifactId>;
};

function asConversationSocket(socket: DenserSocket): DenserSocket & { data: ConversationSocketData } {
  return socket as DenserSocket & { data: ConversationSocketData };
}

function trackSet(
  current: Set<ArtifactId> | undefined,
  conversationId: ArtifactId,
): Set<ArtifactId> {
  const next = current ?? new Set();
  next.add(conversationId);
  return next;
}

function untrackSet(
  current: Set<ArtifactId> | undefined,
  conversationId: ArtifactId,
): Set<ArtifactId> | undefined {
  if (!current) return undefined;
  current.delete(conversationId);
  return current.size > 0 ? current : undefined;
}

/** Conversation subscribe/unsubscribe, typing and conversation presence (who is viewing). */
export function registerConversationHandlers(
  io: DenserServer,
  socket: DenserSocket,
  deps: ConversationHandlerDeps,
): void {
  const typingStore = getPort("typingStore");
  const presenceStore = getPort("presenceStore");
  const conversationSocket = asConversationSocket(socket);

  function emitConversationPresence(conversationId: ArtifactId, viewers: UserId[]): void {
    io.to(conversationRoom(conversationId)).emit(CONVERSATION_PRESENCE_EVENT, {
      conversationId,
      viewers,
    });
  }

  async function leaveConversationViewing(conversationId: ArtifactId): Promise<void> {
    const userId = conversationSocket.data.userId as UserId;
    const { viewers, becameAbsent } = await presenceStore.leaveConversation({
      conversationId,
      userId,
      socketId: conversationSocket.id,
    });
    conversationSocket.data.viewingConversations = untrackSet(
      conversationSocket.data.viewingConversations,
      conversationId,
    );
    if (becameAbsent) {
      emitConversationPresence(conversationId, viewers);
    }
  }

  conversationSocket.on(CONVERSATION_SUBSCRIBE_EVENT, async (body) => {
    const parsed = ConversationSubscribeInput.safeParse(body);
    if (!parsed.success) return;
    const userId = conversationSocket.data.userId as UserId;
    const { conversationId } = parsed.data;
    if (!(await deps.canAccessConversation(userId, conversationId))) return;

    await conversationSocket.join(conversationRoom(conversationId));
    conversationSocket.data.subscribedConversations = trackSet(
      conversationSocket.data.subscribedConversations,
      conversationId,
    );
  });

  conversationSocket.on(CONVERSATION_UNSUBSCRIBE_EVENT, async (body) => {
    const parsed = ConversationSubscribeInput.safeParse(body);
    if (!parsed.success) return;
    const { conversationId } = parsed.data;
    await conversationSocket.leave(conversationRoom(conversationId));
    conversationSocket.data.subscribedConversations = untrackSet(
      conversationSocket.data.subscribedConversations,
      conversationId,
    );
    await leaveConversationViewing(conversationId);
  });

  conversationSocket.on(EMIT_TYPING_EVENT, async (body) => {
    const parsed = EmitTypingInput.safeParse(body);
    if (!parsed.success) return;
    const userId = conversationSocket.data.userId as UserId;
    const { conversationId } = parsed.data;
    if (!(await deps.canAccessConversation(userId, conversationId))) return;

    const { until } = await typingStore.pulse({
      conversationId,
      userId,
      ttlMs: TYPING_TTL_MS,
    });
    conversationSocket.to(conversationRoom(conversationId)).emit(TYPING_EVENT, {
      conversationId,
      userId,
      until,
    });
  });

  conversationSocket.on(CONVERSATION_PRESENCE_PULSE_EVENT, async (body) => {
    const parsed = ConversationPresencePulseInput.safeParse(body);
    if (!parsed.success) return;
    const userId = conversationSocket.data.userId as UserId;
    const { conversationId } = parsed.data;
    if (!(await deps.canAccessConversation(userId, conversationId))) return;

    await conversationSocket.join(conversationRoom(conversationId));
    const { becameViewer, viewers } = await presenceStore.joinConversation({
      conversationId,
      userId,
      socketId: conversationSocket.id,
    });
    conversationSocket.data.viewingConversations = trackSet(
      conversationSocket.data.viewingConversations,
      conversationId,
    );
    if (becameViewer) {
      emitConversationPresence(conversationId, viewers);
    }
  });

  conversationSocket.on(CONVERSATION_PRESENCE_STOP_EVENT, async (body) => {
    const parsed = ConversationPresencePulseInput.safeParse(body);
    if (!parsed.success) return;
    const { conversationId } = parsed.data;
    await leaveConversationViewing(conversationId);
  });

  conversationSocket.on("disconnect", async () => {
    const viewing = conversationSocket.data.viewingConversations;
    if (viewing) {
      for (const conversationId of viewing) {
        await leaveConversationViewing(conversationId);
      }
    }
  });
}
