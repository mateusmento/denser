-- Allow artifact-hosted rows: space_id NULL with root_space_id set (tenant index from host).
-- See docs/ARTIFACT-LOCATION-AND-SHARING.md L2.
ALTER TABLE "artifact" DROP CONSTRAINT "artifact_location_invariant";--> statement-breakpoint
ALTER TABLE "artifact" ADD CONSTRAINT "artifact_location_invariant" CHECK ((
  (
    "location_kind" IS NULL
    AND "location_id" IS NULL
    AND "space_id" IS NULL
    AND "root_space_id" IS NULL
  )
  OR (
    "location_kind" = 'space'
    AND "location_id" IS NOT NULL
    AND "space_id" IS NOT NULL
    AND "root_space_id" IS NOT NULL
    AND "space_id" = "location_id"
  )
  OR (
    "location_kind" = 'artifact'
    AND "location_id" IS NOT NULL
    AND "space_id" IS NULL
  )
));
