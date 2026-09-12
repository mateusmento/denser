import { SEED_SPACE_ENGINEERING } from "@denser/contracts";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startHarness, type E2eHarness } from "./harness.js";

async function waitForReady(
  getStatus: () => Promise<string>,
  timeoutMs = 30_000,
): Promise<void> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const status = await getStatus();
    if (status === "ready" || status === "failed") return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error("timed out waiting for transcription");
}

describe("meetings + transcription (testcontainers)", () => {
  let harness: E2eHarness;

  beforeAll(async () => {
    harness = await startHarness();
  }, 180_000);

  afterAll(async () => {
    await harness.stop();
  });

  it("creates a meeting room, starts and ends a live meeting", async () => {
    const client = await harness.createAuthedClient("alice");
    const { meetingRoom } = await client.createMeetingRoom({
      title: "Standup room",
      spaceId: SEED_SPACE_ENGINEERING,
      joinPolicy: "open",
    });

    expect(meetingRoom.kind).toBe("meeting_room");
    expect(meetingRoom.hostUserIds.length).toBeGreaterThan(0);

    const { meeting } = await client.startMeeting(meetingRoom.id);
    expect(meeting.status).toBe("live");
    expect(meeting.livekitRoomName).toBeTruthy();

    const listed = await client.listMeetings(meetingRoom.id);
    expect(listed.meetings.some((row) => row.id === meeting.id)).toBe(true);

    await expect(client.startMeeting(meetingRoom.id)).rejects.toMatchObject({ status: 409 });

    const creds = await client.getMeetingJoinCredentials(meeting.id);
    expect(creds.credentials.roomName).toBe(meeting.livekitRoomName);
    expect(creds.credentials.token).toBeTruthy();
    expect(creds.credentials.url).toBeTruthy();

    const ended = await client.endMeeting(meeting.id);
    expect(ended.meeting.status).toBe("ended");
  });

  it("requests transcription and reaches ready with cueIds via pg-boss + stub", async () => {
    const client = await harness.createAuthedClient("alice");
    const bytes = new TextEncoder().encode("fake-webm-bytes");

    const started = await client.startSpaceUpload(SEED_SPACE_ENGINEERING, {
      filename: "clip.webm",
      mimeType: "video/webm",
      byteSize: bytes.byteLength,
    });

    await client.uploadSpacePart(SEED_SPACE_ENGINEERING, started.uploadId, 1, bytes);
    const completed = await client.completeSpaceUpload(
      SEED_SPACE_ENGINEERING,
      started.uploadId,
    );

    const { recording } = await client.createRecording({
      attachmentId: completed.attachment.id,
      spaceId: SEED_SPACE_ENGINEERING,
      title: "Clip for transcript",
    });

    expect(recording.transcriptionId).toBeNull();
    expect(recording.transcription.status).toBe("none");

    const requested = await client.requestRecordingTranscription(recording.id);
    expect(requested.transcription.status).toBe("pending");

    await waitForReady(async () => {
      const { transcription } = await client.getRecordingTranscription(recording.id);
      return transcription.status;
    });

    const { transcription } = await client.getRecordingTranscription(recording.id);
    expect(transcription.status).toBe("ready");
    expect(transcription.segments.length).toBeGreaterThan(0);
    expect(transcription.segments[0]?.cueId).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );

    const refreshed = await client.getRecording(recording.id);
    expect(refreshed.recording.transcriptionId).toBeTruthy();
    expect(refreshed.recording.transcription.status).toBe("ready");

    const byId = await client.getTranscription(refreshed.recording.transcriptionId!);
    expect(byId.transcription.id).toBe(refreshed.recording.transcriptionId);
    expect(byId.transcription.segments.length).toBe(transcription.segments.length);

    const generated = await client.generateNotes({
      transcriptionId: refreshed.recording.transcriptionId!,
      hostArtifactId: recording.id,
    });
    expect(generated.status).toBe("pending");
    expect(generated.notesArtifactId).toBeTruthy();

    await waitForReady(async () => {
      const { document } = await client.getDocument(generated.notesArtifactId);
      const status = document.properties?.notesGenerateStatus;
      return typeof status === "string" ? status : "pending";
    });

    const { document: notes } = await client.getDocument(generated.notesArtifactId);
    expect(notes.properties?.notesGenerateStatus).toBe("ready");
    expect(notes.properties?.originTranscriptionId).toBe(
      refreshed.recording.transcriptionId,
    );
    expect(notes.locationKind).toBe("artifact");
    expect(notes.locationId).toBe(recording.id);
    expect(JSON.stringify(notes.body)).toMatch(/Key points/);
    expect(JSON.stringify(notes.body)).toMatch(/timedCue/);

    const listed = await client.getRecordingNotes(recording.id);
    expect(listed.notes?.notesArtifactId).toBe(generated.notesArtifactId);
    expect(listed.notes?.status).toBe("ready");

    const regenerated = await client.generateNotes({
      transcriptionId: refreshed.recording.transcriptionId!,
      hostArtifactId: recording.id,
    });
    expect(regenerated.notesArtifactId).toBe(generated.notesArtifactId);
  });
});
