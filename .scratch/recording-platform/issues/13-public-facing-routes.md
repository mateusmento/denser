# 13 — Public watch/browse routes (shell)

**Epic:** B — Public-facing share  
**Chunk:** B1 lanes  
**Layer:** app  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** resolved  
**Blocked by:** 10  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Unauthenticated routes that load public payload by token. Kind-specific viewers plug in later (Recording E28).

**Owns:** Public layout + router + resolve client.

**Must not touch:** Full Recording social; comment forms for anon.

## API (backend)

_N/A_

## App (frontend)

- [x] Public route(s)
- [x] Resolve token
- [x] Read-only shell
- [x] Slot/kind switch for Recording later

## Reviewer notes

Can ship with placeholder body until Recording player wires in.
## PR

- [ ] Branch + PR when started
