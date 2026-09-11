# 16 — Notes document type + host allowlist

**Epic:** W2 — Intelligence core  
**Chunk:** Notes  
**Layer:** full  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md) · [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** open  
**Blocked by:** 10  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## What to build

Notes DocumentType; allow `locationKind=artifact` hosts **recording** and **meeting_room**; originTranscriptionId (property or column); Save-to-Library works for Notes.

**Owns:** Types, allowlist, create Notes hosted on Recording.

**Must not touch:** timed-cue node (18); Meeting room host UI (23).

## API (backend)

- [ ] Notes document type seed/definition
- [ ] Host allowlist: recording + meeting_room
- [ ] origin → Transcription

## App (frontend)

- [ ] Open Notes Document from Recording when present
