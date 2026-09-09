import type { ArtifactId, SpaceId } from "@denser/contracts";
import { eq, isNull } from "drizzle-orm";
import { db } from "../../db/client.js";
import { artifact } from "../../db/schema/artifact.js";
import { wouldCreateLocationCycle, type LocationGraphNode } from "./location-cycle.js";

async function loadLocationGraphForRoot(
  rootSpaceId: SpaceId | null,
): Promise<Map<string, LocationGraphNode>> {
  const rows =
    rootSpaceId == null
      ? await db
          .select({
            id: artifact.id,
            locationKind: artifact.locationKind,
            locationId: artifact.locationId,
          })
          .from(artifact)
          .where(isNull(artifact.rootSpaceId))
      : await db
          .select({
            id: artifact.id,
            locationKind: artifact.locationKind,
            locationId: artifact.locationId,
          })
          .from(artifact)
          .where(eq(artifact.rootSpaceId, rootSpaceId));

  return new Map(
    rows.map((row) => [
      row.id,
      {
        id: row.id,
        locationKind: row.locationKind,
        locationId: row.locationId,
      },
    ]),
  );
}

async function ensureNode(
  graph: Map<string, LocationGraphNode>,
  id: ArtifactId,
): Promise<void> {
  if (graph.has(id)) return;
  const row = await db.query.artifact.findFirst({ where: eq(artifact.id, id) });
  if (!row) return;
  graph.set(row.id, {
    id: row.id,
    locationKind: row.locationKind,
    locationId: row.locationId,
  });
}

export async function assertNoArtifactLocationCycle(input: {
  movingId: ArtifactId;
  hostId: ArtifactId;
  rootSpaceId: SpaceId | null;
}): Promise<{ ok: true } | { ok: false; reason: "invalid_location_cycle" }> {
  const graph = await loadLocationGraphForRoot(input.rootSpaceId);
  await ensureNode(graph, input.movingId);
  await ensureNode(graph, input.hostId);

  if (wouldCreateLocationCycle(graph, input.movingId, input.hostId)) {
    return { ok: false, reason: "invalid_location_cycle" };
  }
  return { ok: true };
}
