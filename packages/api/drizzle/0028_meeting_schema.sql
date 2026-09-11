ALTER TYPE "public"."artifact_kind" ADD VALUE IF NOT EXISTS 'meeting_room';--> statement-breakpoint
CREATE TYPE "public"."meeting_join_policy" AS ENUM('open', 'knock');--> statement-breakpoint
CREATE TYPE "public"."meeting_status" AS ENUM('scheduled', 'live', 'ended', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."meeting_attendee_admit_state" AS ENUM('joined', 'waiting', 'admitted', 'rejected');--> statement-breakpoint
CREATE TABLE "meeting_room" (
	"artifact_id" uuid PRIMARY KEY NOT NULL,
	"join_policy" "meeting_join_policy" DEFAULT 'open' NOT NULL,
	"host_user_ids" uuid[] DEFAULT '{}' NOT NULL,
	"camera_on_join" boolean DEFAULT true NOT NULL,
	"mic_on_join" boolean DEFAULT true NOT NULL,
	"record_session" boolean DEFAULT false NOT NULL,
	"transcribe" boolean DEFAULT false NOT NULL,
	"generate_notes" boolean DEFAULT false NOT NULL
);--> statement-breakpoint
CREATE TABLE "meeting" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"meeting_room_artifact_id" uuid NOT NULL,
	"status" "meeting_status" DEFAULT 'scheduled' NOT NULL,
	"started_by" uuid,
	"started_at" timestamp with time zone,
	"ended_at" timestamp with time zone,
	"scheduled_starts_at" timestamp with time zone,
	"scheduled_ends_at" timestamp with time zone,
	"calendar_event_id" uuid,
	"conversation_message_id" uuid,
	"recording_artifact_id" uuid,
	"transcription_id" uuid,
	"notes_artifact_id" uuid,
	"livekit_room_name" text,
	"record_session" boolean,
	"transcribe" boolean,
	"generate_notes" boolean,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint
CREATE TABLE "meeting_attendee" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"meeting_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"joined_at" timestamp with time zone,
	"left_at" timestamp with time zone,
	"admit_state" "meeting_attendee_admit_state" DEFAULT 'joined' NOT NULL,
	"is_camera_on" boolean DEFAULT false NOT NULL,
	"is_microphone_on" boolean DEFAULT false NOT NULL,
	"is_screen_sharing" boolean DEFAULT false NOT NULL,
	"livekit_participant_id" text
);--> statement-breakpoint
ALTER TABLE "meeting_room" ADD CONSTRAINT "meeting_room_artifact_id_artifact_id_fk" FOREIGN KEY ("artifact_id") REFERENCES "public"."artifact"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meeting" ADD CONSTRAINT "meeting_meeting_room_artifact_id_artifact_id_fk" FOREIGN KEY ("meeting_room_artifact_id") REFERENCES "public"."artifact"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meeting" ADD CONSTRAINT "meeting_started_by_user_id_fk" FOREIGN KEY ("started_by") REFERENCES "public"."user"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meeting" ADD CONSTRAINT "meeting_recording_artifact_id_artifact_id_fk" FOREIGN KEY ("recording_artifact_id") REFERENCES "public"."artifact"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meeting" ADD CONSTRAINT "meeting_transcription_id_transcription_id_fk" FOREIGN KEY ("transcription_id") REFERENCES "public"."transcription"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meeting" ADD CONSTRAINT "meeting_notes_artifact_id_artifact_id_fk" FOREIGN KEY ("notes_artifact_id") REFERENCES "public"."artifact"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meeting_attendee" ADD CONSTRAINT "meeting_attendee_meeting_id_meeting_id_fk" FOREIGN KEY ("meeting_id") REFERENCES "public"."meeting"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "meeting_attendee" ADD CONSTRAINT "meeting_attendee_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "meeting_one_live_per_room_idx" ON "meeting" USING btree ("meeting_room_artifact_id") WHERE "status" = 'live';--> statement-breakpoint
CREATE UNIQUE INDEX "meeting_attendee_meeting_user_idx" ON "meeting_attendee" USING btree ("meeting_id","user_id");
