import { z } from "zod";
import { ArtifactId, SpaceId } from "./ids.js";

/**
 * Where an artifact lives (replaces artifact `spaceId` as SoT).
 * @see docs/ARTIFACT-LOCATION-AND-SHARING.md
 */
export const ArtifactLocationKind = z.enum(["space", "artifact"]);
export type ArtifactLocationKind = z.infer<typeof ArtifactLocationKind>;

/**
 * Target of `locationKind`: SpaceId when `space`, host ArtifactId when `artifact`.
 * Both are UUIDs; interpret with `locationKind`.
 */
export const ArtifactLocationId = z.union([SpaceId, ArtifactId]);
export type ArtifactLocationId = z.infer<typeof ArtifactLocationId>;

const artifactLocationFields = z.object({
  locationKind: ArtifactLocationKind.nullable(),
  locationId: ArtifactLocationId.nullable(),
});

function bothNullOrBothSet(value: {
  locationKind: ArtifactLocationKind | null;
  locationId: ArtifactLocationId | null;
}): boolean {
  return (
    (value.locationKind === null && value.locationId === null) ||
    (value.locationKind !== null && value.locationId !== null)
  );
}

/** Pair of location columns (null kind iff null id). */
export const ArtifactLocation = artifactLocationFields.refine(bothNullOrBothSet, {
  message: "locationKind and locationId must both be null or both set",
});
export type ArtifactLocation = z.infer<typeof ArtifactLocation>;

/** Shell fields for DTOs: location + tenancy index. */
export const ArtifactLocationShell = artifactLocationFields
  .extend({
    rootSpaceId: SpaceId.nullable(),
  })
  .refine(bothNullOrBothSet, {
    message: "locationKind and locationId must both be null or both set",
  });
export type ArtifactLocationShell = z.infer<typeof ArtifactLocationShell>;

/**
 * L6: map legacy artifact `spaceId` → location columns.
 * `spaceId` null → personal-home root (both location null).
 * Overloads: a set `spaceId` always maps to a set location, so callers that
 * already narrowed the id get a non-null result; anything else still gets
 * the general `ArtifactLocation`.
 */
export function locationFromLegacySpaceId(spaceId: SpaceId): {
  locationKind: "space";
  locationId: SpaceId;
};
export function locationFromLegacySpaceId(spaceId: null): {
  locationKind: null;
  locationId: null;
};
export function locationFromLegacySpaceId(spaceId: SpaceId | null): ArtifactLocation;
export function locationFromLegacySpaceId(spaceId: SpaceId | null): ArtifactLocation {
  if (spaceId === null) {
    return { locationKind: null, locationId: null };
  }
  return { locationKind: "space", locationId: spaceId };
}

/**
 * Temporary dual-read: derive legacy `spaceId` from location when kind is space.
 * Returns null for home roots and for artifact-hosted rows (no parallel space filing).
 */
export function legacySpaceIdFromLocation(location: ArtifactLocation): SpaceId | null {
  if (location.locationKind === "space" && location.locationId !== null) {
    return location.locationId as SpaceId;
  }
  return null;
}
