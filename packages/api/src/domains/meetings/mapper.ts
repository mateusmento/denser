import type {
  MeetingAttendeeView,
  MeetingPipelineStatus,
  MeetingRoomView,
  MeetingView,
  TranscriptionStatus,
} from "@denser/contracts";
import type { artifact } from "../../db/schema/artifact.js";
import { toArtifactSummary } from "../artifacts/mapper.js";
import type { MeetingAttendeeRow, MeetingRoomRow, MeetingRow } from "./repository.js";

function toIso(value: Date | null | undefined): string | null {
  return value ? value.toISOString() : null;
}

export function toMeetingRoomView(
  artifactRow: typeof artifact.$inferSelect,
  room: MeetingRoomRow,
): MeetingRoomView {
  return {
    ...toArtifactSummary(artifactRow),
    joinPolicy: room.joinPolicy,
    hostUserIds: room.hostUserIds,
    cameraOnJoin: room.cameraOnJoin,
    micOnJoin: room.micOnJoin,
    recordSession: room.recordSession,
    transcribe: room.transcribe,
    generateNotes: room.generateNotes,
  };
}

export function toMeetingView(
  row: MeetingRow,
  pipeline?: {
    transcriptionStatus?: TranscriptionStatus;
    notesStatus?: MeetingPipelineStatus;
  },
): MeetingView {
  return {
    id: row.id,
    meetingRoomArtifactId: row.meetingRoomArtifactId,
    status: row.status,
    startedBy: row.startedBy ?? null,
    startedAt: toIso(row.startedAt),
    endedAt: toIso(row.endedAt),
    scheduledStartsAt: toIso(row.scheduledStartsAt) ?? undefined,
    scheduledEndsAt: toIso(row.scheduledEndsAt) ?? undefined,
    calendarEventId: row.calendarEventId ?? undefined,
    conversationMessageId: row.conversationMessageId ?? undefined,
    recordingArtifactId: row.recordingArtifactId ?? null,
    transcriptionId: row.transcriptionId ?? null,
    notesArtifactId: row.notesArtifactId ?? null,
    transcriptionStatus: pipeline?.transcriptionStatus ?? "none",
    notesStatus: pipeline?.notesStatus ?? "none",
    livekitRoomName: row.livekitRoomName ?? null,
    recordSession: row.recordSession,
    transcribe: row.transcribe,
    generateNotes: row.generateNotes,
  };
}

export function toMeetingAttendeeView(
  row: MeetingAttendeeRow,
  name: string | null = null,
): MeetingAttendeeView {
  return {
    id: row.id,
    meetingId: row.meetingId,
    userId: row.userId,
    name,
    joinedAt: toIso(row.joinedAt),
    leftAt: toIso(row.leftAt),
    admitted: row.admitState === "admitted" || row.admitState === "joined",
    admitState: row.admitState,
    media: {
      cameraOn: row.isCameraOn,
      micOn: row.isMicrophoneOn,
      isScreenSharing: row.isScreenSharing,
    },
  };
}
