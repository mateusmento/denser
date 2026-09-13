import type { MeetingId, UserId } from "@denser/contracts";
import { getPort } from "../../ports/container.js";
import * as meetingRepository from "./repository.js";
import { runPostMeetingJobs } from "./post-meeting-jobs.js";

const DEFAULT_GRACE_SECONDS = 45;
const MIN_GRACE_SECONDS = 5;
const MAX_GRACE_SECONDS = 300;

const inProcessTimers = new Map<string, ReturnType<typeof setTimeout>>();

/** Parse / clamp grace from env (seconds). Exported for tests. */
export function meetingEmptyAutoEndGraceSeconds(
  raw: string | undefined = process.env.MEETING_EMPTY_AUTO_END_GRACE_SECONDS,
): number {
  const parsed = Number.parseInt(raw?.trim() ?? "", 10);
  if (!Number.isFinite(parsed)) return DEFAULT_GRACE_SECONDS;
  return Math.min(MAX_GRACE_SECONDS, Math.max(MIN_GRACE_SECONDS, parsed));
}

export async function scheduleEmptyAutoEnd(meetingId: MeetingId): Promise<void> {
  const grace = meetingEmptyAutoEndGraceSeconds();
  const { getPgBoss, isPgBossStarted } = await import("../../jobs/pg-boss.js");
  const { MEETING_EMPTY_AUTO_END_QUEUE } = await import("../../jobs/queues.js");

  if (!isPgBossStarted()) {
    scheduleInProcess(meetingId, grace);
    return;
  }
  await cancelEmptyAutoEnd(meetingId);
  await getPgBoss().send(
    MEETING_EMPTY_AUTO_END_QUEUE,
    { meetingId },
    { startAfter: grace, singletonKey: meetingId },
  );
}

export async function cancelEmptyAutoEnd(meetingId: MeetingId): Promise<void> {
  clearInProcess(meetingId);
  const { getPgBoss, isPgBossStarted } = await import("../../jobs/pg-boss.js");
  const { MEETING_EMPTY_AUTO_END_QUEUE } = await import("../../jobs/queues.js");
  if (!isPgBossStarted()) return;

  const boss = getPgBoss();
  const jobs = await boss.findJobs(MEETING_EMPTY_AUTO_END_QUEUE, {
    key: meetingId,
    queued: true,
  });
  if (jobs.length === 0) return;
  await boss.cancel(
    MEETING_EMPTY_AUTO_END_QUEUE,
    jobs.map((job) => job.id),
  );
}

/**
 * End a live Meeting that is still empty after grace.
 * Uses the first room host for post-meeting job authorship.
 */
export async function runEmptyAutoEnd(meetingId: MeetingId): Promise<"ended" | "skipped"> {
  const row = await meetingRepository.findMeetingById(meetingId);
  if (!row || row.status !== "live") return "skipped";

  const active = await meetingRepository.countActiveAttendees(meetingId);
  if (active > 0) return "skipped";

  const room = await meetingRepository.findMeetingRoomByArtifactId(row.meetingRoomArtifactId);
  if (!room) return "skipped";

  const hostUserId = (room.hostUserIds[0] ?? row.startedBy) as UserId | null | undefined;
  if (!hostUserId) {
    console.error("[meetings] empty auto-end missing host", meetingId);
    return "skipped";
  }

  const livekitRoomName = row.livekitRoomName;
  const updated = await meetingRepository.updateMeetingStatus(meetingId, {
    status: "ended",
    endedAt: new Date(),
    livekitRoomName: null,
  });
  if (!updated) return "skipped";

  try {
    await runPostMeetingJobs({
      meeting: updated,
      room,
      hostUserId,
      livekitRoomName,
    });
  } catch (error) {
    console.error("[meetings] empty auto-end post-meeting jobs failed", meetingId, error);
  }

  if (livekitRoomName) {
    await getPort("liveKitMeetingMedia").deleteRoom(livekitRoomName);
  }

  return "ended";
}

function scheduleInProcess(meetingId: MeetingId, graceSeconds: number): void {
  clearInProcess(meetingId);
  const timer = setTimeout(() => {
    inProcessTimers.delete(meetingId);
    runEmptyAutoEnd(meetingId).catch((error: unknown) => {
      console.error("[meetings] in-process empty auto-end failed", meetingId, error);
    });
  }, graceSeconds * 1000);
  inProcessTimers.set(meetingId, timer);
}

function clearInProcess(meetingId: MeetingId): void {
  const timer = inProcessTimers.get(meetingId);
  if (!timer) return;
  clearTimeout(timer);
  inProcessTimers.delete(meetingId);
}

/** Test helper: clear in-process timers. */
export function resetEmptyAutoEndInProcessForTests(): void {
  for (const timer of inProcessTimers.values()) clearTimeout(timer);
  inProcessTimers.clear();
}
