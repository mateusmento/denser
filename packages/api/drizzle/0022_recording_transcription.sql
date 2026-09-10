CREATE TYPE "public"."recording_transcription_status" AS ENUM('none', 'pending', 'ready', 'failed');--> statement-breakpoint
ALTER TABLE "recording" ADD COLUMN "transcription_status" "recording_transcription_status" DEFAULT 'none' NOT NULL;--> statement-breakpoint
ALTER TABLE "recording" ADD COLUMN "transcription_segments" jsonb DEFAULT '[]'::jsonb NOT NULL;
