import type { ArtifactId, SpaceId, UserId } from "@denser/contracts";
import { eq } from "drizzle-orm";
import { db } from "../../db/client.js";
import { artifact } from "../../db/schema/artifact.js";
import { space } from "../../db/schema/space.js";
import { toArtifactSummary } from "../artifacts/mapper.js";
import { toSpaceSummary } from "../spaces/mapper.js";
import { updateSpace } from "../spaces/repository.js";
import {
  canManageSpace,
  requireArtifactAccess,
  requireSpaceManagement,
} from "../tenancy/access.js";
import { createPublicShareToken, isArtifactPublishableLocation } from "./token.js";

async function canToggleArtifactPublicFacing(
  userId: UserId,
  row: typeof artifact.$inferSelect,
): Promise<boolean> {
  if (row.locationKind === null || row.spaceId === null) {
    return row.createdBy === userId;
  }
  if (row.locationKind === "space") {
    return canManageSpace(userId, row.spaceId);
  }
  return row.createdBy === userId;
}

export async function publishSpace(userId: UserId, spaceId: SpaceId) {
  const row = await requireSpaceManagement(userId, spaceId);
  if (!row) return { ok: false as const, reason: "not_found" as const };

  if (row.publicFacing && row.publicShareToken) {
    return { ok: true as const, space: toSpaceSummary(row) };
  }

  const updated = await updateSpace(spaceId, {
    publicFacing: true,
    publicShareToken: createPublicShareToken(),
  });
  if (!updated) return { ok: false as const, reason: "not_found" as const };
  return { ok: true as const, space: toSpaceSummary(updated) };
}

export async function unpublishSpace(userId: UserId, spaceId: SpaceId) {
  const row = await requireSpaceManagement(userId, spaceId);
  if (!row) return { ok: false as const, reason: "not_found" as const };

  if (!row.publicFacing && row.publicShareToken == null) {
    return { ok: true as const, space: toSpaceSummary(row) };
  }

  const updated = await updateSpace(spaceId, {
    publicFacing: false,
    publicShareToken: null,
  });
  if (!updated) return { ok: false as const, reason: "not_found" as const };
  return { ok: true as const, space: toSpaceSummary(updated) };
}

export async function publishArtifact(userId: UserId, artifactId: ArtifactId) {
  const row = await requireArtifactAccess(userId, artifactId);
  if (!row) return { ok: false as const, reason: "not_found" as const };

  if (!isArtifactPublishableLocation(row)) {
    return { ok: false as const, reason: "invalid_location" as const };
  }
  if (!(await canToggleArtifactPublicFacing(userId, row))) {
    return { ok: false as const, reason: "forbidden" as const };
  }

  if (row.publicFacing && row.publicShareToken) {
    return { ok: true as const, artifact: toArtifactSummary(row) };
  }

  const [updated] = await db
    .update(artifact)
    .set({
      publicFacing: true,
      publicShareToken: createPublicShareToken(),
      updatedAt: new Date(),
    })
    .where(eq(artifact.id, artifactId))
    .returning();

  if (!updated) return { ok: false as const, reason: "not_found" as const };
  return { ok: true as const, artifact: toArtifactSummary(updated) };
}

export async function unpublishArtifact(userId: UserId, artifactId: ArtifactId) {
  const row = await requireArtifactAccess(userId, artifactId);
  if (!row) return { ok: false as const, reason: "not_found" as const };

  if (!(await canToggleArtifactPublicFacing(userId, row))) {
    return { ok: false as const, reason: "forbidden" as const };
  }

  if (!row.publicFacing && row.publicShareToken == null) {
    return { ok: true as const, artifact: toArtifactSummary(row) };
  }

  const [updated] = await db
    .update(artifact)
    .set({
      publicFacing: false,
      publicShareToken: null,
      updatedAt: new Date(),
    })
    .where(eq(artifact.id, artifactId))
    .returning();

  if (!updated) return { ok: false as const, reason: "not_found" as const };
  return { ok: true as const, artifact: toArtifactSummary(updated) };
}

/**
 * Nested spaces inherit public-facing from an ancestor's explicit publish
 * (computed; child columns are not cascaded on parent unpublish).
 */
export async function isSpaceEffectivelyPublicFacing(spaceId: SpaceId): Promise<boolean> {
  let currentId: SpaceId | null = spaceId;
  while (currentId) {
    const row: { publicFacing: boolean; parentSpaceId: SpaceId | null } | undefined =
      await db.query.space.findFirst({
        where: eq(space.id, currentId),
        columns: { publicFacing: true, parentSpaceId: true },
      });
    if (!row) return false;
    if (row.publicFacing) return true;
    currentId = row.parentSpaceId;
  }
  return false;
}
