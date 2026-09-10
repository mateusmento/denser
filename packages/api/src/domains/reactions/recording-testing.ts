import type { ArtifactId, UserId } from "@denser/contracts";
import type { RecordingReactionRepository, RecordingReactionRow } from "./recording-repository.js";

export function createInMemoryRecordingReactionRepository() {
  const state: RecordingReactionRow[] = [];
  const recordings = new Set<ArtifactId>();
  const repo: RecordingReactionRepository = {
    async recordingExists(recordingId) {
      return recordings.has(recordingId);
    },
    async listForRecording(recordingId) {
      return state.filter((row) => row.recordingId === recordingId);
    },
    async listForRecordings(recordingIds) {
      const ids = new Set(recordingIds);
      return state.filter((row) => ids.has(row.recordingId));
    },
    async countByRecordingIds(recordingIds) {
      const map = new Map<ArtifactId, number>();
      for (const id of recordingIds) map.set(id, 0);
      for (const row of state) {
        if (!map.has(row.recordingId)) continue;
        map.set(row.recordingId, (map.get(row.recordingId) ?? 0) + 1);
      }
      return map;
    },
    async removeReaction(input) {
      const index = state.findIndex(
        (row) =>
          row.recordingId === input.recordingId &&
          row.emoji === input.emoji &&
          row.userId === input.userId,
      );
      if (index < 0) return false;
      state.splice(index, 1);
      return true;
    },
    async addReaction(input) {
      if (
        state.some(
          (row) =>
            row.recordingId === input.recordingId &&
            row.emoji === input.emoji &&
            row.userId === input.userId,
        )
      ) {
        return;
      }
      state.push({
        recordingId: input.recordingId,
        emoji: input.emoji,
        userId: input.userId,
        reactedAt: input.reactedAt,
      });
    },
  };
  function seedRecording(recordingId: ArtifactId) {
    recordings.add(recordingId);
  }
  return { repo, state, seedRecording };
}
