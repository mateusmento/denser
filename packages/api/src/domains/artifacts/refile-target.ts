import type { SpaceId } from "@denser/contracts";

/**
 * Resolve the space target for Save-to-Library / refile.
 * Explicit `spaceId` (including null home) wins; otherwise default from host space.
 */
export function resolveRefileTargetSpaceId(input: {
  explicitSpaceId: SpaceId | null | undefined;
  currentLocationKind: "space" | "artifact" | null;
  hostSpaceId: SpaceId | null | undefined;
}): { ok: true; spaceId: SpaceId | null } | { ok: false; reason: "invalid_location" } {
  if (input.explicitSpaceId !== undefined) {
    return { ok: true, spaceId: input.explicitSpaceId };
  }
  if (input.currentLocationKind === "artifact" && input.hostSpaceId !== undefined) {
    return { ok: true, spaceId: input.hostSpaceId };
  }
  return { ok: false, reason: "invalid_location" };
}
