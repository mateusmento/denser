CREATE TYPE "public"."attachment_kind" AS ENUM('blob', 'recording_ref');--> statement-breakpoint
ALTER TABLE "attachment" ADD COLUMN "kind" "attachment_kind" DEFAULT 'blob' NOT NULL;--> statement-breakpoint
ALTER TABLE "attachment" ADD COLUMN "recording_artifact_id" uuid;--> statement-breakpoint
ALTER TABLE "attachment" ALTER COLUMN "storage_key" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "attachment" ADD CONSTRAINT "attachment_recording_artifact_id_artifact_id_fk" FOREIGN KEY ("recording_artifact_id") REFERENCES "public"."artifact"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "attachment" ADD CONSTRAINT "attachment_kind_invariant" CHECK ((
  ("kind" = 'blob' AND "storage_key" IS NOT NULL AND "recording_artifact_id" IS NULL) OR
  ("kind" = 'recording_ref' AND "storage_key" IS NULL AND "recording_artifact_id" IS NOT NULL)
));--> statement-breakpoint
CREATE INDEX "attachment_recording_artifact_idx" ON "attachment" USING btree ("recording_artifact_id");
