# 34 — Open ⇒ comment/react; anonymous read-only

**Epic:** F — Recording social  
**Chunk:** F1 time-coded  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md) · [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** resolved  
**Blocked by:** 30 · 31 · 10  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Enforce Q8 for authenticated openers; public anonymous remains read-only (sign-in to social).

**Owns:** Authz checks + public UI gating.

**Must not touch:** Guest anonymous comments.

## API (backend)

- [x] Reject anon mutate
- [x] Allow auth openers

## App (frontend)

- [x] Public view hides compose
- [x] Sign-in CTA
## PR

- [x] Branch + PR when started
