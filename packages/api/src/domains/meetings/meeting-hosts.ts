import type { UserId } from "@denser/contracts";

/**
 * The creator of a meeting room is always one of its hosts. The stored host
 * list must never exclude them, no matter what list a create or patch input
 * carries.
 */
export function resolveHostUserIds(
  hostUserIds: readonly UserId[] | undefined,
  createdBy: UserId,
): UserId[] {
  return [...new Set([createdBy, ...(hostUserIds ?? [])])];
}

/** A host is anyone on the host list, or the room's creator. */
export function isMeetingHost(
  hostUserIds: readonly UserId[],
  createdBy: UserId,
  userId: UserId,
): boolean {
  return hostUserIds.includes(userId) || createdBy === userId;
}
