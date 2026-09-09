ALTER TABLE "space" ADD COLUMN "public_facing" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "space" ADD COLUMN "public_share_token" text;--> statement-breakpoint
ALTER TABLE "space" ADD CONSTRAINT "space_public_facing_token_invariant" CHECK ((
  ("public_facing" = false AND "public_share_token" IS NULL) OR
  ("public_facing" = true AND "public_share_token" IS NOT NULL)
));--> statement-breakpoint
CREATE UNIQUE INDEX "space_public_share_token_uidx" ON "space" USING btree ("public_share_token") WHERE "public_share_token" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "artifact" ADD COLUMN "public_facing" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "artifact" ADD COLUMN "public_share_token" text;--> statement-breakpoint
ALTER TABLE "artifact" ADD CONSTRAINT "artifact_public_facing_token_invariant" CHECK ((
  ("public_facing" = false AND "public_share_token" IS NULL) OR
  ("public_facing" = true AND "public_share_token" IS NOT NULL)
));--> statement-breakpoint
CREATE UNIQUE INDEX "artifact_public_share_token_uidx" ON "artifact" USING btree ("public_share_token") WHERE "public_share_token" IS NOT NULL;
