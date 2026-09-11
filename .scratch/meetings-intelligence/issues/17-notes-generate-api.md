# 17 — Generate Notes API + LLM provider port

**Epic:** W2 — Intelligence core  
**Chunk:** Notes  
**Layer:** api  
**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** done  
**Blocked by:** 13 · 16  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## What to build

POST generate Notes for a Transcription (Recording-only path first). Requires ready Transcription. Creates or regenerates same Document. LLM port (stub → real in Rust service later). Default template: prose + key points / takeaways / decisions / actions. Emit timed-cue marks when possible.

**Owns:** Notes generate command + provider.

**Must not touch:** Meeting post-job (22).

## API (backend)

- [x] GenerateNotes command
- [x] Authz: can open host Recording
- [x] Stub LLM provider OK
- [x] Wire EnqueueNotesJob

## App (frontend)

_N/A_ (UI in 19)
