import type {
  ArtifactId,
  ArtifactLocationId,
  ArtifactLocationKind,
  SpaceId,
  UserId,
} from "@denser/contracts";
import { legacySpaceIdFromLocation, locationFromLegacySpaceId } from "@denser/contracts";
import { resolveTenantRootSpaceId } from "../spaces/service.js";
import { requireArtifactAccess, requireSpaceAccess } from "../tenancy/access.js";
import { assertAllowedArtifactLocationHostKind } from "./host-allowlist.js";
import { assertNoArtifactLocationCycle } from "./location-cycle-store.js";

export type ArtifactFilingInput = {
  /** @deprecated Prefer locationKind/locationId. */
  spaceId?: SpaceId | null | undefined;
  locationKind?: ArtifactLocationKind | null | undefined;
  locationId?: ArtifactLocationId | null | undefined;
};

export type ResolvedArtifactFiling = {
  locationKind: ArtifactLocationKind | null;
  locationId: ArtifactLocationId | null;
  /** Dual-read projection when `locationKind=space`; otherwise null. */
  spaceId: SpaceId | null;
  rootSpaceId: SpaceId | null;
};

function hasLocationPair(input: ArtifactFilingInput): boolean {
  return input.locationKind !== undefined || input.locationId !== undefined;
}

/**
 * Resolve create/patch filing to location columns + dual-read `spaceId`.
 * Prefers explicit location fields over legacy `spaceId` when either location field is present.
 */
export async function resolveArtifactFiling(
  userId: UserId,
  input: ArtifactFilingInput,
  options?: { movingArtifactId?: ArtifactId },
): Promise<
  | { ok: true; filing: ResolvedArtifactFiling }
  | { ok: false; reason: "not_found" | "invalid_location" | "invalid_location_cycle" }
> {
  if (hasLocationPair(input)) {
    const kind = input.locationKind ?? null;
    const id = input.locationId ?? null;
    if ((kind === null) !== (id === null)) {
      return { ok: false, reason: "invalid_location" };
    }
    if (kind === null || id === null) {
      return {
        ok: true,
        filing: {
          locationKind: null,
          locationId: null,
          spaceId: null,
          rootSpaceId: null,
        },
      };
    }
    if (kind === "space") {
      const space = await requireSpaceAccess(userId, id as SpaceId);
      if (!space) return { ok: false, reason: "not_found" };
      return {
        ok: true,
        filing: {
          locationKind: "space",
          locationId: space.id,
          spaceId: space.id,
          rootSpaceId: resolveTenantRootSpaceId(space),
        },
      };
    }

    const host = await requireArtifactAccess(userId, id as ArtifactId);
    if (!host) return { ok: false, reason: "not_found" };
    const allow = assertAllowedArtifactLocationHostKind(host.kind);
    if (!allow.ok) return allow;

    const filing: ResolvedArtifactFiling = {
      locationKind: "artifact",
      locationId: host.id,
      spaceId: null,
      rootSpaceId: host.rootSpaceId,
    };

    if (options?.movingArtifactId) {
      const cycle = await assertNoArtifactLocationCycle({
        movingId: options.movingArtifactId,
        hostId: host.id,
        rootSpaceId: host.rootSpaceId,
      });
      if (!cycle.ok) return cycle;
    }

    return { ok: true, filing };
  }

  if (input.spaceId !== undefined) {
    if (input.spaceId === null) {
      return {
        ok: true,
        filing: {
          locationKind: null,
          locationId: null,
          spaceId: null,
          rootSpaceId: null,
        },
      };
    }
    const space = await requireSpaceAccess(userId, input.spaceId);
    if (!space) return { ok: false, reason: "not_found" };
    const location = locationFromLegacySpaceId(space.id);
    return {
      ok: true,
      filing: {
        ...location,
        spaceId: legacySpaceIdFromLocation(location),
        rootSpaceId: resolveTenantRootSpaceId(space),
      },
    };
  }

  return {
    ok: true,
    filing: {
      locationKind: null,
      locationId: null,
      spaceId: null,
      rootSpaceId: null,
    },
  };
}
