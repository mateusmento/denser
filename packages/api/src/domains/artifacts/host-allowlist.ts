import type { ArtifactLocationKind } from "@denser/contracts";

/** Host kinds allowed for `locationKind=artifact` (Notes on recording/meeting_room). */
export const ARTIFACT_LOCATION_HOST_KINDS = [
  "conversation",
  "document",
  "recording",
  "meeting_room",
] as const;

export type ArtifactLocationHostKind = (typeof ARTIFACT_LOCATION_HOST_KINDS)[number];

const HOST_KIND_SET = new Set<string>(ARTIFACT_LOCATION_HOST_KINDS);

export function isAllowedArtifactLocationHostKind(kind: string): kind is ArtifactLocationHostKind {
  return HOST_KIND_SET.has(kind);
}

export function assertAllowedArtifactLocationHostKind(
  kind: string,
): { ok: true } | { ok: false; reason: "invalid_location" } {
  if (!isAllowedArtifactLocationHostKind(kind)) {
    return { ok: false, reason: "invalid_location" };
  }
  return { ok: true };
}

export function isArtifactLocationKind(
  value: string | null | undefined,
): value is ArtifactLocationKind {
  return value === "space" || value === "artifact";
}
