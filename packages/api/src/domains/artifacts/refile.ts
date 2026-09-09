import type { ArtifactId, RefileArtifactInput, SpaceId, UserId } from "@denser/contracts";
import { locationFromLegacySpaceId } from "@denser/contracts";
import { requireArtifactAccess } from "../tenancy/access.js";
import * as artifactRepository from "./repository.js";
import { toArtifactSummary } from "./mapper.js";
import { resolveArtifactFiling } from "./resolve-artifact-filing.js";
import { resolveRefileTargetSpaceId } from "./refile-target.js";

export async function refileArtifact(
  userId: UserId,
  artifactId: ArtifactId,
  input: RefileArtifactInput,
) {
  const row = await requireArtifactAccess(userId, artifactId);
  if (!row) {
    return { ok: false as const, reason: "not_found" as const };
  }

  if (row.version !== input.version) {
    return {
      ok: false as const,
      reason: "conflict" as const,
      artifact: toArtifactSummary(row),
    };
  }

  let hostSpaceId: SpaceId | null | undefined;
  if (row.locationKind === "artifact" && row.locationId) {
    const host = await requireArtifactAccess(userId, row.locationId as ArtifactId);
    if (!host) {
      return { ok: false as const, reason: "not_found" as const };
    }
    hostSpaceId = host.spaceId;
  }

  const target = resolveRefileTargetSpaceId({
    explicitSpaceId: input.spaceId,
    currentLocationKind: row.locationKind,
    hostSpaceId,
  });
  if (!target.ok) {
    return { ok: false as const, reason: target.reason };
  }

  const location = locationFromLegacySpaceId(target.spaceId);
  const filingResult = await resolveArtifactFiling(userId, location, {
    movingArtifactId: artifactId,
  });
  if (!filingResult.ok) {
    return {
      ok: false as const,
      reason:
        filingResult.reason === "not_found"
          ? ("not_found" as const)
          : (filingResult.reason as "invalid_location" | "invalid_location_cycle"),
    };
  }

  const { filing } = filingResult;
  const updated = await artifactRepository.updateArtifactWithVersion({
    artifactId: row.id,
    expectedVersion: row.version,
    title: row.title,
    spaceId: filing.spaceId,
    rootSpaceId: filing.rootSpaceId,
    locationKind: filing.locationKind,
    locationId: filing.locationId,
  });

  if (!updated) {
    return { ok: false as const, reason: "not_found" as const };
  }

  return { ok: true as const, artifact: toArtifactSummary(updated) };
}
