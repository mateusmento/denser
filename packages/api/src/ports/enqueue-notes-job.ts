import type { ArtifactId, EnqueueNotesJob, TranscriptionId } from "@denser/contracts";
import { getPgBoss, isPgBossStarted } from "../jobs/pg-boss.js";
import { NOTES_QUEUE } from "../jobs/queues.js";
import { runNotesJob } from "../jobs/run-notes-job.js";

/** Enqueue Notes generate via pg-boss; in-process fallback when boss is down (unit tests). */
export const enqueueNotesJob: EnqueueNotesJob = async (input) => {
  if (!isPgBossStarted()) {
    runNotesJob(input).catch((error: unknown) => {
      console.error("[notes] in-process job crashed", input.transcriptionId, error);
    });
    return;
  }

  await getPgBoss().send(NOTES_QUEUE, {
    transcriptionId: input.transcriptionId,
    hostArtifactId: input.hostArtifactId,
    ...(input.notesArtifactId ? { notesArtifactId: input.notesArtifactId } : {}),
  });
};

export type { ArtifactId, TranscriptionId };
