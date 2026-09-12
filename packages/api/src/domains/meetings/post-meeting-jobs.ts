import type { ArtifactId, MeetingId, TranscriptionId, UserId } from "@denser/contracts";
import { getPort } from "../../ports/container.js";
import * as recordingRepository from "../recordings/repository.js";
import { enqueueTranscriptionJobInTx } from "../../ports/enqueue-transcription-job.js";
import type { MeetingRoomRow, MeetingRow } from "./repository.js";
import * as meetingRepository from "./repository.js";
import { applyCaptureToggleImplications } from "./capture-toggles.js";

export function resolveMeetingCaptureToggles(
  room: MeetingRoomRow,
  meetingRow: MeetingRow,
): { recordSession: boolean; transcribe: boolean; generateNotes: boolean } {
  return applyCaptureToggleImplications(
    {
      recordSession: room.recordSession,
      transcribe: room.transcribe,
      generateNotes: room.generateNotes,
    },
    {
      ...(meetingRow.recordSession != null ? { recordSession: meetingRow.recordSession } : {}),
      ...(meetingRow.transcribe != null ? { transcribe: meetingRow.transcribe } : {}),
      ...(meetingRow.generateNotes != null ? { generateNotes: meetingRow.generateNotes } : {}),
    },
  );
}

/**
 * After EndMeeting: stop egress, attach Recording, enqueue Transcription / Notes per toggles.
 * Idempotent when links already exist.
 *
 * Audio-only egress: when `transcribe` is on and `recordSession` is off (flagged path).
 */
export async function runPostMeetingJobs(input: {
  meeting: MeetingRow;
  room: MeetingRoomRow;
  hostUserId: UserId;
  livekitRoomName: string | null;
}): Promise<MeetingRow> {
  const toggles = resolveMeetingCaptureToggles(input.room, input.meeting);
  let meeting = input.meeting;

  const wantsCapture =
    toggles.recordSession || (toggles.transcribe && !toggles.recordSession);
  if (wantsCapture && !meeting.recordingArtifactId && input.livekitRoomName) {
    const audioOnly = !toggles.recordSession && toggles.transcribe;
    await getPort("meetingEgress").start({
      meetingId: meeting.id as MeetingId,
      livekitRoomName: input.livekitRoomName,
      audioOnly,
    });
    const finalized = await getPort("meetingEgress").stopAndAttach({
      meetingId: meeting.id as MeetingId,
      livekitRoomName: input.livekitRoomName,
      hostUserId: input.hostUserId,
      meetingRoomArtifactId: input.room.artifactId,
    });
    if (finalized.recordingArtifactId) {
      meeting =
        (await meetingRepository.updateMeetingLinks(meeting.id, {
          recordingArtifactId: finalized.recordingArtifactId,
        })) ?? meeting;
    }
  }

  const recordingId = meeting.recordingArtifactId;
  if (toggles.transcribe && recordingId && !meeting.transcriptionId) {
    const marked = await recordingRepository.markTranscriptionPendingIfIdle(recordingId, {
      onBecamePending: (tx, id) => enqueueTranscriptionJobInTx(id, tx),
    });
    if (marked?.transcription.id) {
      meeting =
        (await meetingRepository.updateMeetingLinks(meeting.id, {
          transcriptionId: marked.transcription.id as TranscriptionId,
        })) ?? meeting;
    }
  }

  if (toggles.generateNotes) {
    const transcriptionId = meeting.transcriptionId;
    if (transcriptionId && !meeting.notesArtifactId) {
      const transcription = await recordingRepository.findTranscriptionById(transcriptionId);
      if (transcription?.status === "ready") {
        // Create pending Notes Document on the Meeting room, then enqueue.
        const { generateNotes } = await import("../notes/service.js");
        await generateNotes(input.hostUserId, {
          transcriptionId,
          hostArtifactId: input.room.artifactId as ArtifactId,
        });
        meeting = (await meetingRepository.findMeetingById(meeting.id)) ?? meeting;
      }
    }
  }

  return meeting;
}
