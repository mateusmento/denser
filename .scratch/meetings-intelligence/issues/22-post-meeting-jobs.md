# 22 — Post-meeting job chain (transcribe → notes)

**Epic:** W3 — Meeting capture  
**Chunk:** Capture  
**Layer:** api  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md) · [ADR 0004](../../../docs/adr/0004-transcription-jobs-pg-boss.md)  
**Status:** done  
**Blocked by:** 12 · 13 · 20 · 21 · 16 · 17  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## What to build

On EndMeeting: enqueue work per toggles — Transcription (whisper on Recording preferred), then Notes Document on Meeting room linked to Meeting + origin Transcription. Share Transcription with Recording when both exist.

**Owns:** Post-meeting orchestration.

**Must not touch:** Live captions SoT (24).

## API (backend)

- [x] EndMeeting hooks → pg-boss
- [x] Meeting → transcriptionId / notesArtifactId
- [x] Notes hosted on meeting_room
- [x] Idempotent if already produced

## App (frontend)

_N/A_
