import type { MeetingInCallLayoutMode, MeetingInCallTileView } from "../incall-types";

export type MeetingInCallLayout = {
  mode: MeetingInCallLayoutMode;
  featured: MeetingInCallTileView | null;
  dock: readonly MeetingInCallTileView[];
  grid: readonly MeetingInCallTileView[];
};

/** Pure layout projection: pin/speaker wins featured; others dock or fill grid. */
export function projectInCallLayout(
  tiles: readonly MeetingInCallTileView[],
  mode: MeetingInCallLayoutMode,
): MeetingInCallLayout {
  if (tiles.length === 0) {
    return { mode, featured: null, dock: [], grid: [] };
  }

  if (mode === "grid") {
    return { mode, featured: null, dock: [], grid: tiles };
  }

  const pinned = tiles.find((tile) => tile.pinned);
  const speaking = tiles.find((tile) => tile.speaking && !tile.isLocal);
  const featured = pinned ?? speaking ?? tiles.find((tile) => tile.screenSharing) ?? tiles[0]!;
  const dock = tiles.filter((tile) => tile.id !== featured.id);
  return { mode, featured, dock, grid: [] };
}
