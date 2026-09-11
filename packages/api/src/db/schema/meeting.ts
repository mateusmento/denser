import type {
  ArtifactId,
  MeetingAttendeeId,
  MeetingId,
  MeetingJoinPolicy,
  MeetingStatus,
  TranscriptionId,
  UserId,
} from "@denser/contracts";
import { sql } from "drizzle-orm";
import {
  boolean,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { artifact } from "./artifact.js";
import { user } from "./auth.js";
import { transcription } from "./transcription.js";

export const meetingJoinPolicyEnum = pgEnum("meeting_join_policy", ["open", "knock"]);

export const meetingStatusEnum = pgEnum("meeting_status", [
  "scheduled",
  "live",
  "ended",
  "cancelled",
]);

export const meetingAttendeeAdmitStateEnum = pgEnum("meeting_attendee_admit_state", [
  "joined",
  "waiting",
  "admitted",
  "rejected",
]);

/** Extension table for artifact kind = meeting_room. */
export const meetingRoom = pgTable("meeting_room", {
  artifactId: uuid("artifact_id")
    .$type<ArtifactId>()
    .primaryKey()
    .references(() => artifact.id, { onDelete: "cascade" }),
  joinPolicy: meetingJoinPolicyEnum("join_policy")
    .$type<MeetingJoinPolicy>()
    .notNull()
    .default("open"),
  hostUserIds: uuid("host_user_ids").array().$type<UserId[]>().notNull().default([]),
  cameraOnJoin: boolean("camera_on_join").notNull().default(true),
  micOnJoin: boolean("mic_on_join").notNull().default(true),
  recordSession: boolean("record_session").notNull().default(false),
  transcribe: boolean("transcribe").notNull().default(false),
  generateNotes: boolean("generate_notes").notNull().default(false),
});

export type MeetingRoomRow = typeof meetingRoom.$inferSelect;

/** One Meeting occurrence (not an artifact). */
export const meeting = pgTable(
  "meeting",
  {
    id: uuid("id").$type<MeetingId>().primaryKey().defaultRandom(),
    meetingRoomArtifactId: uuid("meeting_room_artifact_id")
      .$type<ArtifactId>()
      .notNull()
      .references(() => artifact.id, { onDelete: "cascade" }),
    status: meetingStatusEnum("status").$type<MeetingStatus>().notNull().default("scheduled"),
    startedBy: uuid("started_by")
      .$type<UserId>()
      .references(() => user.id, { onDelete: "set null" }),
    startedAt: timestamp("started_at", { withTimezone: true }),
    endedAt: timestamp("ended_at", { withTimezone: true }),
    scheduledStartsAt: timestamp("scheduled_starts_at", { withTimezone: true }),
    scheduledEndsAt: timestamp("scheduled_ends_at", { withTimezone: true }),
    calendarEventId: uuid("calendar_event_id"),
    conversationMessageId: uuid("conversation_message_id"),
    recordingArtifactId: uuid("recording_artifact_id")
      .$type<ArtifactId>()
      .references(() => artifact.id, { onDelete: "set null" }),
    transcriptionId: uuid("transcription_id")
      .$type<TranscriptionId>()
      .references(() => transcription.id, { onDelete: "set null" }),
    notesArtifactId: uuid("notes_artifact_id")
      .$type<ArtifactId>()
      .references(() => artifact.id, { onDelete: "set null" }),
    livekitRoomName: text("livekit_room_name"),
    recordSession: boolean("record_session"),
    transcribe: boolean("transcribe"),
    generateNotes: boolean("generate_notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    /** ≤1 live Meeting per room (MEETINGS.md invariant). */
    uniqueIndex("meeting_one_live_per_room_idx")
      .on(table.meetingRoomArtifactId)
      .where(sql`${table.status} = 'live'`),
  ],
);

export type MeetingRow = typeof meeting.$inferSelect;

export const meetingAttendee = pgTable(
  "meeting_attendee",
  {
    id: uuid("id").$type<MeetingAttendeeId>().primaryKey().defaultRandom(),
    meetingId: uuid("meeting_id")
      .$type<MeetingId>()
      .notNull()
      .references(() => meeting.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .$type<UserId>()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    joinedAt: timestamp("joined_at", { withTimezone: true }),
    leftAt: timestamp("left_at", { withTimezone: true }),
    admitState: meetingAttendeeAdmitStateEnum("admit_state").notNull().default("joined"),
    isCameraOn: boolean("is_camera_on").notNull().default(false),
    isMicrophoneOn: boolean("is_microphone_on").notNull().default(false),
    isScreenSharing: boolean("is_screen_sharing").notNull().default(false),
    livekitParticipantId: text("livekit_participant_id"),
  },
  (table) => [
    uniqueIndex("meeting_attendee_meeting_user_idx").on(table.meetingId, table.userId),
  ],
);

export type MeetingAttendeeRow = typeof meetingAttendee.$inferSelect;
