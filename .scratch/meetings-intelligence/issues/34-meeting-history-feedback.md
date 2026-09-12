# 34 — Meeting history intelligence feedback

**Epic:** W4 polish / dogfood  
**Chunk:** App ∥ api  
**Layer:** full  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md) · [ui-surfaces/meeting-room.md](../../../docs/ui-surfaces/meeting-room.md)  
**Status:** done  
**Blocked by:** 07 · 23 · 22  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

Meeting history must show **real** capture progress — not only “No transcript” when work is pending or missing feedback entirely.

**Owns:** `MeetingView` status fields; history mapping + poll while pending; continue Notes when Transcription becomes ready after End.

**Must not touch:** LiveKit egress internals (32).

## Deliverable

- [x] `MeetingView` exposes `transcriptionStatus` (+ notes progress signal)
- [x] History labels: Transcribing… / Transcript ready|failed / Notes pending|ready
- [x] Poll meetings list while any row is pending
- [x] When transcription job → ready, enqueue Notes if Meeting `generateNotes` and no notes yet

## Done when

After End with Transcribe on (and Recording attached), history shows Transcribing… then Transcript ready; with Generate notes, Notes appear without requiring a second End.
