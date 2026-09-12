import type { ArtifactId } from "@denser/contracts";
import { getPort } from "../ports/container.js";
import { processTranscriptionJob } from "../domains/recordings/transcription-worker.js";
import * as recordingRepository from "../domains/recordings/repository.js";
import * as meetingRepository from "../domains/meetings/repository.js";
import { resolveMeetingCaptureToggles } from "../domains/meetings/post-meeting-jobs.js";

async function loadJobRecording(artifactId: ArtifactId) {
  const recordingRow = await recordingRepository.findRecordingByArtifactId(artifactId);
  if (!recordingRow) return undefined;
  const transcriptionRow = recordingRow.transcriptionId
    ? await recordingRepository.findTranscriptionById(recordingRow.transcriptionId)
    : undefined;
  return {
    storageKey: recordingRow.storageKey,
    mimeType: recordingRow.mimeType,
    transcriptionStatus: transcriptionRow?.status ?? "none",
  };
}

/**
 * When Transcription becomes ready after End, Notes may still be waiting —
 * post-meeting only enqueues Notes if the transcript was already ready.
 */
async function continueMeetingNotesIfNeeded(recordingArtifactId: ArtifactId): Promise<void> {
  const recording = await recordingRepository.findRecordingByArtifactId(recordingArtifactId);
  if (!recording?.transcriptionId) return;

  const meeting = await meetingRepository.findMeetingByTranscriptionId(recording.transcriptionId);
  if (!meeting || meeting.notesArtifactId) return;

  const room = await meetingRepository.findMeetingRoomByArtifactId(meeting.meetingRoomArtifactId);
  if (!room) return;

  const toggles = resolveMeetingCaptureToggles(room, meeting);
  if (!toggles.generateNotes) return;

  const hostUserId = meeting.startedBy;
  if (!hostUserId) return;

  const { generateNotes } = await import("../domains/notes/service.js");
  await generateNotes(hostUserId, {
    transcriptionId: recording.transcriptionId,
    hostArtifactId: meeting.meetingRoomArtifactId,
  });
}

/** Consume one transcription job (provider → ready|failed). */
export async function runTranscriptionJob(recordingArtifactId: ArtifactId): Promise<void> {
  const outcome = await processTranscriptionJob(recordingArtifactId, {
    findRecording: loadJobRecording,
    markReady: recordingRepository.markTranscriptionReady,
    markFailed: recordingRepository.markTranscriptionFailed,
    provider: getPort("transcriptionProvider"),
  });
  if (outcome === "ready") {
    try {
      await continueMeetingNotesIfNeeded(recordingArtifactId);
    } catch (error) {
      console.error("[transcription] continue notes failed", recordingArtifactId, error);
    }
  }
}
