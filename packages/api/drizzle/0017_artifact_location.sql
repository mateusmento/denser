CREATE TYPE "public"."artifact_location_kind" AS ENUM('space', 'artifact');--> statement-breakpoint
ALTER TABLE "artifact" ADD COLUMN "location_kind" "artifact_location_kind";--> statement-breakpoint
ALTER TABLE "artifact" ADD COLUMN "location_id" uuid;--> statement-breakpoint
UPDATE "artifact" SET "location_kind" = 'space', "location_id" = "space_id" WHERE "space_id" IS NOT NULL;--> statement-breakpoint
UPDATE "artifact" SET "location_kind" = NULL, "location_id" = NULL WHERE "space_id" IS NULL;--> statement-breakpoint
ALTER TABLE "artifact" ADD CONSTRAINT "artifact_location_kind_id_invariant" CHECK ((
  ("location_kind" IS NULL AND "location_id" IS NULL) OR
  ("location_kind" IS NOT NULL AND "location_id" IS NOT NULL)
));--> statement-breakpoint
CREATE INDEX "artifact_location_idx" ON "artifact" USING btree ("location_kind","location_id");
