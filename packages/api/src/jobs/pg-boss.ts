import { PgBoss } from "pg-boss";
import type { ArtifactId, MeetingId, TranscriptionId } from "@denser/contracts";
import { runTranscriptionJob } from "./run-transcription-job.js";
import { runNotesJob } from "./run-notes-job.js";
import { runEmptyAutoEnd } from "../domains/meetings/empty-auto-end.js";
import {
  MEETING_EMPTY_AUTO_END_QUEUE,
  NOTES_QUEUE,
  TRANSCRIPTION_QUEUE,
  type MeetingEmptyAutoEndJobPayload,
  type NotesJobPayload,
  type TranscriptionJobPayload,
} from "./queues.js";

let boss: PgBoss | null = null;
let started = false;

/** Shared pg-boss instance (null until startPgBoss). */
export function getPgBoss(): PgBoss {
  if (!boss) {
    throw new Error("pg-boss has not been started");
  }
  return boss;
}

export function isPgBossStarted(): boolean {
  return started;
}

/**
 * Start pg-boss, ensure queues, register transcription + notes workers.
 * Safe to call once per process; no-ops if already started.
 */
export async function startPgBoss(connectionString = process.env.DATABASE_URL): Promise<PgBoss> {
  if (started && boss) return boss;
  if (!connectionString) {
    throw new Error("DATABASE_URL is required to start pg-boss");
  }

  const instance = new PgBoss({
    connectionString,
    migrate: true,
  });
  instance.on("error", (error: unknown) => {
    console.error("[pg-boss] error", error);
  });

  await instance.start();
  await instance.createQueue(TRANSCRIPTION_QUEUE, {
    retryLimit: 3,
    retryDelay: 30,
    retryBackoff: true,
    expireInSeconds: 60 * 30,
  });
  await instance.createQueue(NOTES_QUEUE, {
    retryLimit: 3,
    retryDelay: 30,
    retryBackoff: true,
    expireInSeconds: 60 * 30,
  });
  await instance.createQueue(MEETING_EMPTY_AUTO_END_QUEUE, {
    retryLimit: 1,
    expireInSeconds: 60 * 10,
  });

  await instance.work<TranscriptionJobPayload>(
    TRANSCRIPTION_QUEUE,
    { batchSize: 1, pollingIntervalSeconds: 1 },
    async ([job]) => {
      if (!job) return;
      await runTranscriptionJob(job.data.recordingArtifactId as ArtifactId);
    },
  );

  await instance.work<NotesJobPayload>(
    NOTES_QUEUE,
    { batchSize: 1, pollingIntervalSeconds: 1 },
    async ([job]) => {
      if (!job) return;
      await runNotesJob({
        transcriptionId: job.data.transcriptionId as TranscriptionId,
        hostArtifactId: job.data.hostArtifactId as ArtifactId,
        ...(job.data.notesArtifactId
          ? { notesArtifactId: job.data.notesArtifactId as ArtifactId }
          : {}),
      });
    },
  );

  await instance.work<MeetingEmptyAutoEndJobPayload>(
    MEETING_EMPTY_AUTO_END_QUEUE,
    { batchSize: 1, pollingIntervalSeconds: 1 },
    async ([job]) => {
      if (!job) return;
      await runEmptyAutoEnd(job.data.meetingId as MeetingId);
    },
  );

  boss = instance;
  started = true;
  console.log("[pg-boss] started");
  return instance;
}

export async function stopPgBoss(): Promise<void> {
  if (!boss) return;
  await boss.stop({ graceful: true, timeout: 10_000 });
  boss = null;
  started = false;
}
