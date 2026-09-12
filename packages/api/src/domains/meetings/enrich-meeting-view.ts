import type {
  MeetingPipelineStatus,
  MeetingView,
  NotesGenerateStatus,
  TranscriptionStatus,
} from "@denser/contracts";
import * as documentRepository from "../documents/repository.js";
import * as recordingRepository from "../recordings/repository.js";
import { toMeetingView } from "./mapper.js";
import { resolveMeetingCaptureToggles } from "./post-meeting-jobs.js";
import type { MeetingRoomRow, MeetingRow } from "./repository.js";

const NOTES_STATUS_FIELD = "notesGenerateStatus";

function notesStatusFromFields(
  fields: Record<string, unknown> | null | undefined,
): NotesGenerateStatus {
  const value = fields?.[NOTES_STATUS_FIELD];
  if (value === "pending" || value === "ready" || value === "failed" || value === "idle") {
    return value;
  }
  return "idle";
}

function toNotesPipelineStatus(status: NotesGenerateStatus): MeetingPipelineStatus {
  if (status === "pending" || status === "ready" || status === "failed") return status;
  return "none";
}

/**
 * Resolve Transcription + Notes progress for Meeting history / clients.
 */
export async function enrichMeetingView(
  row: MeetingRow,
  room: MeetingRoomRow,
): Promise<MeetingView> {
  let transcriptionStatus: TranscriptionStatus = "none";
  if (row.transcriptionId) {
    const transcription = await recordingRepository.findTranscriptionById(row.transcriptionId);
    transcriptionStatus = transcription?.status ?? "none";
  }

  let notesStatus: MeetingPipelineStatus = "none";
  if (row.notesArtifactId) {
    const body = await documentRepository.findDocumentBody(row.notesArtifactId);
    notesStatus = toNotesPipelineStatus(notesStatusFromFields(body?.fields));
    if (notesStatus === "none") notesStatus = "ready";
  } else {
    const toggles = resolveMeetingCaptureToggles(room, row);
    if (
      toggles.generateNotes &&
      (transcriptionStatus === "pending" || transcriptionStatus === "ready")
    ) {
      notesStatus = "pending";
    }
  }

  return toMeetingView(row, { transcriptionStatus, notesStatus });
}

export async function enrichMeetingViews(
  rows: readonly MeetingRow[],
  room: MeetingRoomRow,
): Promise<MeetingView[]> {
  return Promise.all(rows.map((row) => enrichMeetingView(row, room)));
}
