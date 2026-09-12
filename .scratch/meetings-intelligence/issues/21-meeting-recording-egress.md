# 21 — Meeting Recording egress / attach

**Epic:** W3 — Meeting capture  
**Chunk:** Capture  
**Layer:** api  
**Domain:** [MEETINGS.md](../../../docs/MEETINGS.md) · [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** done  
**Blocked by:** 04 · 20 · recording artifact API  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## What to build

When `record_session`: LiveKit egress (or equivalent) → Recording artifact; Meeting → recording link. Audio-only path when transcribe without full video (flag).

**Owns:** Egress port + AttachRecording to Meeting.

**Must not touch:** Notes generate (22).

## API (backend)

- [x] Start/stop egress with Meeting
- [x] Create Recording + link Meeting
- [x] Audio-only option documented

## App (frontend)

- [x] Recording indicator in call (minimal)
