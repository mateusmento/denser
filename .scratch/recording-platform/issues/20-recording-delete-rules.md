# 20 — Recording hard-delete rules

**Epic:** C — Recording artifact  
**Chunk:** C1 birth paths  
**Layer:** api  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md)  
**Status:** resolved  
**Blocked by:** 14  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Hard-delete: creator always; + canManage when space-filed in private space. Erase blob. Conversation-located with no refs eligible for teardown rules as specced.

**Owns:** Delete authz + blob teardown.

**Must not touch:** Message soft-delete cascade (must not wipe Recording).

## API (backend)

- [x] Authz Q13
- [x] Blob erase
- [x] Message delete does not cascade
- [x] Hosted Recording teardown when last ref released

## App (frontend)

_N/A_
## PR

- [ ] Branch + PR when started
