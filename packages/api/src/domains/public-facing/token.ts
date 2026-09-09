import { randomBytes } from "node:crypto";
import type { PublicShareToken } from "@denser/contracts";

/** Opaque share token (≥20 chars) for public-facing URLs. */
export function createPublicShareToken(): PublicShareToken {
  return randomBytes(24).toString("base64url") as PublicShareToken;
}

/** Artifacts may publish only when space-filed or at personal-home root (not host-contained). */
export function isArtifactPublishableLocation(location: {
  locationKind: "space" | "artifact" | null;
}): boolean {
  return location.locationKind === "space" || location.locationKind === null;
}
