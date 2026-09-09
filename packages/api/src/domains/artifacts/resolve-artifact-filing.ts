import type {
  ArtifactId,
  ArtifactLocationId,
  ArtifactLocationKind,
  SpaceId,
  UserId,
} from "@denser/contracts";
import { legacySpaceIdFromLocation, locationFromLegacySpaceId } from "@denser/contracts";
import { findSpaceById } from "../spaces/repository.js";
import { resolveTenantRootSpaceId } from "../spaces/service.js";
import { requireArtifactAccess, requireSpaceAccess } from "../tenancy/access.js";

/** Host kinds allowed for `locationKind=artifact` (recording-platform 06 expands deliberately). */
const ARTIFACT_HOST_KINDS = new Set(["conversation", "document"]);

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
): Promise<
  | { ok: true; filing: ResolvedArtifactFiling }
  | { ok: false; reason: "not_found" | "invalid_location" }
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
    if (!ARTIFACT_HOST_KINDS.has(host.kind)) {
      return { ok: false, reason: "invalid_location" };
    }
    return {
      ok: true,
      filing: {
        locationKind: "artifact",
        locationId: host.id,
        spaceId: null,
        rootSpaceId: host.rootSpaceId,
      },
    };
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

/** Optional context space for DMs — must stay in the same workspace root. */
export async function assertSpaceInRoot(
  spaceId: SpaceId,
  rootSpaceId: SpaceId,
): Promise<boolean> {
  const space = await findSpaceById(spaceId);
  if (!space) return false;
  return resolveTenantRootSpaceId(space) === rootSpaceId;
}
