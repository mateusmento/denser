# 01 — Meeting room + Meeting contracts

**Epic:** W1 — Meetings foundation  
**Chunk:** M0 schema  
**Layer:** api  
**Domain:** [MEETINGS.md](../../../docs/MEETINGS.md) · [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** done  
**Blocked by:** None  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md)

## What to build

Contracts for Meeting room artifact extension + Meeting occurrence (ids, status, settings including capture toggles placeholders).

**Owns:** `@denser/contracts` meeting types.

**Must not touch:** LiveKit; Notes generate.

## API (backend)

- [x] MeetingRoom / Meeting DTOs
- [x] Status enum; join_policy; hosts
- [x] Capture toggle fields on room + meeting (wired in 20)

## App (frontend)

_N/A_
