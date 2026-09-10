import type { ArtifactId, MessageId, UserId } from "@denser/contracts";
import type { ReactionAggregateSource } from "./aggregate.js";

export type ReactionRow = ReactionAggregateSource & {
  messageId: MessageId;
};

export type ReactionRepository = {
  findMessageConversation(messageId: MessageId): Promise<ArtifactId | null>;
  listForMessage(messageId: MessageId): Promise<ReactionRow[]>;
  listForMessages(messageIds: readonly MessageId[]): Promise<ReactionRow[]>;
  removeReaction(input: { messageId: MessageId; emoji: string; userId: UserId }): Promise<boolean>;
  addReaction(input: {
    messageId: MessageId;
    emoji: string;
    userId: UserId;
    reactedAt: Date;
  }): Promise<void>;
};
