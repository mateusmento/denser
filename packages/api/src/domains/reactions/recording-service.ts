import type {
  ArtifactId,
  ReactionAggregateDto,
  ReactionToggleAction,
  UserId,
} from "@denser/contracts";
import { aggregateReactions } from "./aggregate.js";
import type { RecordingReactionRepository } from "./recording-repository.js";

export type RecordingReactionAccess = (userId: UserId, recordingId: ArtifactId) => Promise<boolean>;

export type RecordingReactionServiceDeps = {
  repo: RecordingReactionRepository;
  access: RecordingReactionAccess;
};

export type ToggleRecordingReactionResult =
  | {
      ok: true;
      recordingId: ArtifactId;
      action: ReactionToggleAction;
      reactions: ReactionAggregateDto[];
    }
  | { ok: false; reason: "not_found" };

export type RecordingReactionService = {
  toggleReaction(
    userId: UserId,
    recordingId: ArtifactId,
    emoji: string,
  ): Promise<ToggleRecordingReactionResult>;
  loadAggregatesForRecording(
    recordingId: ArtifactId,
    viewerId: UserId,
  ): Promise<ReactionAggregateDto[]>;
  loadAggregatesForRecordings(
    recordingIds: readonly ArtifactId[],
    viewerId: UserId,
  ): Promise<Map<ArtifactId, ReactionAggregateDto[]>>;
  loadCountsForRecordings(recordingIds: readonly ArtifactId[]): Promise<Map<ArtifactId, number>>;
};

export function createRecordingReactionService(
  deps: RecordingReactionServiceDeps,
): RecordingReactionService {
  const { repo } = deps;

  async function loadAggregatesForRecording(recordingId: ArtifactId, viewerId: UserId) {
    return aggregateReactions(await repo.listForRecording(recordingId), viewerId);
  }

  async function loadAggregatesForRecordings(
    recordingIds: readonly ArtifactId[],
    viewerId: UserId,
  ) {
    const rows = await repo.listForRecordings(recordingIds);
    const byRecording = new Map<ArtifactId, typeof rows>();
    for (const row of rows) {
      const bucket = byRecording.get(row.recordingId);
      if (bucket) bucket.push(row);
      else byRecording.set(row.recordingId, [row]);
    }
    const map = new Map<ArtifactId, ReactionAggregateDto[]>();
    for (const recordingId of recordingIds) {
      map.set(recordingId, aggregateReactions(byRecording.get(recordingId) ?? [], viewerId));
    }
    return map;
  }

  async function loadCountsForRecordings(recordingIds: readonly ArtifactId[]) {
    return repo.countByRecordingIds(recordingIds);
  }

  async function toggleReaction(
    userId: UserId,
    recordingId: ArtifactId,
    emoji: string,
  ): Promise<ToggleRecordingReactionResult> {
    if (!(await repo.recordingExists(recordingId)) || !(await deps.access(userId, recordingId))) {
      return { ok: false, reason: "not_found" };
    }
    const removed = await repo.removeReaction({ recordingId, emoji, userId });
    const action: ReactionToggleAction = removed ? "removed" : "added";
    if (!removed) {
      await repo.addReaction({ recordingId, emoji, userId, reactedAt: new Date() });
    }
    const reactions = await loadAggregatesForRecording(recordingId, userId);
    return { ok: true, recordingId, action, reactions };
  }

  return {
    toggleReaction,
    loadAggregatesForRecording,
    loadAggregatesForRecordings,
    loadCountsForRecordings,
  };
}
