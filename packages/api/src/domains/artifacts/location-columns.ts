import type { ArtifactLocationId, ArtifactLocationKind, SpaceId } from "@denser/contracts";
import { locationFromLegacySpaceId } from "@denser/contracts";

/** Dual-write columns from legacy `spaceId` until API cutover (recording-platform 03). */
export function locationColumnsFromSpaceId(spaceId: SpaceId | null): {
  locationKind: ArtifactLocationKind | null;
  locationId: ArtifactLocationId | null;
} {
  return locationFromLegacySpaceId(spaceId);
}
