import {
  type ArtifactId,
  type AttachmentId,
  type MessageId,
  type SpaceId,
  type UserId,
} from "@denser/contracts";
import { sql } from "drizzle-orm";
import {
  check,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { artifact } from "./artifact.js";
import { user } from "./auth.js";
import { message } from "./message.js";
import { space } from "./space.js";

export const attachmentKindEnum = pgEnum("attachment_kind", ["blob", "recording_ref"]);

export const attachment = pgTable(
  "attachment",
  {
    id: uuid("id").primaryKey().$type<AttachmentId>().defaultRandom(),
    kind: attachmentKindEnum("kind").notNull().default("blob"),
    rootSpaceId: uuid("root_space_id")
      .$type<SpaceId>()
      .notNull()
      .references(() => space.id, { onDelete: "cascade" }),
    conversationId: uuid("conversation_id")
      .$type<ArtifactId>()
      .references(() => artifact.id, { onDelete: "cascade" }),
    /** Recording artifact when kind=recording_ref; null for blob attachments. */
    recordingArtifactId: uuid("recording_artifact_id")
      .$type<ArtifactId>()
      .references(() => artifact.id, { onDelete: "cascade" }),
    uploadedBy: uuid("uploaded_by")
      .$type<UserId>()
      .notNull()
      .references(() => user.id, { onDelete: "restrict" }),
    storageKey: text("storage_key"),
    mimeType: text("mime_type").notNull(),
    originalFilename: text("original_filename").notNull(),
    byteSize: integer("byte_size").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("attachment_root_space_idx").on(table.rootSpaceId),
    index("attachment_recording_artifact_idx").on(table.recordingArtifactId),
    check(
      "attachment_kind_invariant",
      sql`(
        (${table.kind} = 'blob' AND ${table.storageKey} IS NOT NULL AND ${table.recordingArtifactId} IS NULL) OR
        (${table.kind} = 'recording_ref' AND ${table.storageKey} IS NULL AND ${table.recordingArtifactId} IS NOT NULL)
      )`,
    ),
  ],
);

export const messageAttachment = pgTable(
  "message_attachment",
  {
    messageId: uuid("message_id")
      .$type<MessageId>()
      .notNull()
      .references(() => message.id, { onDelete: "cascade" }),
    attachmentId: uuid("attachment_id")
      .$type<AttachmentId>()
      .notNull()
      .references(() => attachment.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.messageId, table.attachmentId] }),
    index("message_attachment_attachment_id_idx").on(table.attachmentId),
  ],
);
