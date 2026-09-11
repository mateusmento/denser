CREATE TYPE "public"."transcription_source" AS ENUM('whisper', 'livekit_captions');--> statement-breakpoint
CREATE TABLE "transcription" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"status" "recording_transcription_status" DEFAULT 'none' NOT NULL,
	"source" "transcription_source",
	"segments" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);--> statement-breakpoint
ALTER TABLE "recording" ADD COLUMN "transcription_id" uuid;--> statement-breakpoint
-- Backfill: rows that already started/finished transcription become first-class entities with cueIds.
WITH src AS (
	SELECT
		"artifact_id",
		"transcription_status",
		"transcription_segments",
		gen_random_uuid() AS "new_id"
	FROM "recording"
	WHERE "transcription_status" <> 'none'
),
ins AS (
	INSERT INTO "transcription" ("id", "status", "source", "segments", "created_at", "updated_at")
	SELECT
		src."new_id",
		src."transcription_status",
		CASE
			WHEN src."transcription_status" = 'ready' THEN 'whisper'::"transcription_source"
			ELSE NULL
		END,
		COALESCE(
			(
				SELECT jsonb_agg(
					jsonb_build_object(
						'cueId', gen_random_uuid(),
						'start', COALESCE((elem->>'start')::double precision, 0),
						'end', COALESCE((elem->>'end')::double precision, 0),
						'text', COALESCE(elem->>'text', '')
					)
					ORDER BY ordinality
				)
				FROM jsonb_array_elements(
					CASE
						WHEN jsonb_typeof(src."transcription_segments") = 'array' THEN src."transcription_segments"
						ELSE '[]'::jsonb
					END
				) WITH ORDINALITY AS t(elem, ordinality)
			),
			'[]'::jsonb
		),
		now(),
		now()
	FROM src
	RETURNING "id"
)
UPDATE "recording" AS r
SET "transcription_id" = src."new_id"
FROM src
WHERE r."artifact_id" = src."artifact_id";--> statement-breakpoint
ALTER TABLE "recording" DROP COLUMN "transcription_status";--> statement-breakpoint
ALTER TABLE "recording" DROP COLUMN "transcription_segments";--> statement-breakpoint
ALTER TABLE "recording" ADD CONSTRAINT "recording_transcription_id_transcription_id_fk" FOREIGN KEY ("transcription_id") REFERENCES "public"."transcription"("id") ON DELETE set null ON UPDATE no action;
