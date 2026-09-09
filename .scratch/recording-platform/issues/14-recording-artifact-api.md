# 14 — Recording artifact kind (owns blob)

**Epic:** C — Recording artifact  
**Chunk:** C0 scaffold  
**Layer:** api  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md) · [ATTACHMENTS.md](../../../docs/ATTACHMENTS.md)  
**Status:** resolved  
**Blocked by:** 03  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Introduce `recording` artifact kind. Recording **owns** its media blob. Create/get/hard-delete (delete erases blob).

**Owns:** Recording domain + routes + blob ownership wiring.

**Must not touch:** Reference attachment type (15); composer cutover (19); transcription.

## API (backend)

- [x] Kind recording in contracts
- [x] Create with blob / upload association
- [x] GET recording
- [x] Hard-delete erases blob
- [x] Provenance fields (recordedAt/by) as available

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
