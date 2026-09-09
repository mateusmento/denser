export type LocationGraphNode = {
  id: string;
  locationKind: "space" | "artifact" | null;
  locationId: string | null;
};

/**
 * True if moving `movingId` under `newHostId` would create a self-host or cycle
 * in the `locationKind=artifact` chain. Walks upward from the host.
 */
export function wouldCreateLocationCycle(
  nodes: ReadonlyMap<string, LocationGraphNode>,
  movingId: string,
  newHostId: string,
): boolean {
  if (movingId === newHostId) return true;

  const visited = new Set<string>();
  let cursor: string | null = newHostId;

  while (cursor) {
    if (cursor === movingId) return true;
    if (visited.has(cursor)) return true;
    visited.add(cursor);

    const node = nodes.get(cursor);
    if (!node || node.locationKind !== "artifact" || !node.locationId) {
      return false;
    }
    cursor = node.locationId;
  }
  return false;
}
