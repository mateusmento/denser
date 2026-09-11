import { fromDrizzle } from "pg-boss";
import { sql } from "drizzle-orm";
import type { ArtifactId, EnqueueTranscriptionJob } from "@denser/contracts";
import { db } from "../db/client.js";
import { getPgBoss, isPgBossStarted } from "../jobs/pg-boss.js";
import { TRANSCRIPTION_QUEUE } from "../jobs/queues.js";
import { runTranscriptionJob } from "../jobs/run-transcription-job.js";

export { runTranscriptionJob };

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Enqueue via pg-boss; falls back to in-process run when boss is not started (unit tests). */
export const enqueueTranscriptionJob: EnqueueTranscriptionJob = async ({
  recordingArtifactId,
}) => {
  if (!isPgBossStarted()) {
    runTranscriptionJob(recordingArtifactId).catch((error: unknown) => {
      console.error("[transcription] in-process job crashed", recordingArtifactId, error);
    });
    return;
  }

  await getPgBoss().send(TRANSCRIPTION_QUEUE, {
    recordingArtifactId,
  });
};

/** Insert job in the same DB transaction as the pending mark (ADR 0004). */
export async function enqueueTranscriptionJobInTx(
  recordingArtifactId: ArtifactId,
  tx: Tx,
): Promise<void> {
  if (!isPgBossStarted()) {
    // Defer until after the outer transaction commits.
    queueMicrotask(() => {
      runTranscriptionJob(recordingArtifactId).catch((error: unknown) => {
        console.error("[transcription] in-process job crashed", recordingArtifactId, error);
      });
    });
    return;
  }

  await getPgBoss().send(
    TRANSCRIPTION_QUEUE,
    { recordingArtifactId },
    { db: fromDrizzle(tx, sql) },
  );
}
