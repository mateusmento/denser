# 02 — Meeting room + Meeting schema

**Epic:** W1 — Meetings foundation  
**Chunk:** M0 schema  
**Layer:** api  
**Domain:** [MEETINGS.md](../../../docs/MEETINGS.md)  
**Status:** open  
**Blocked by:** 01  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md)

## What to build

DB tables for meeting_room extension, meeting, meeting_attendee. Artifact kind `meeting_room`.

**Owns:** Drizzle schema + migration.

**Must not touch:** HTTP (03); LiveKit.

## API (backend)

- [ ] meeting_room / meeting / meeting_attendee tables
- [ ] ≤1 live Meeting per room invariant (DB or service)
- [ ] Links nullable: recording_artifact_id, transcription_id, notes_artifact_id (FK later OK)

## App (frontend)

_N/A_
