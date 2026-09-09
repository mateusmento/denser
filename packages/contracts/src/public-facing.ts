import { z } from "zod";

/**
 * Opaque unguessable token for public-facing share URLs (not the raw space/artifact id).
 * @see docs/ARTIFACT-LOCATION-AND-SHARING.md (P6)
 */
export const PublicShareToken = z.string().min(20).max(128);
export type PublicShareToken = z.infer<typeof PublicShareToken>;

/** Publish state on space or artifact — independent of Space `visibility`. */
export const PublicFacingFields = z.object({
  publicFacing: z.boolean(),
  /** Set when published; null when not public-facing (cleared on unpublish). */
  publicShareToken: PublicShareToken.nullable(),
});
export type PublicFacingFields = z.infer<typeof PublicFacingFields>;
