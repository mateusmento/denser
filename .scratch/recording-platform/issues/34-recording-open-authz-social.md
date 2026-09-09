# 34 — Open ⇒ comment/react; anonymous read-only

**Epic:** F — Recording social  
**Chunk:** F1 time-coded  
**Layer:** full  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md) · [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** open  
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

- [ ] Reject anon mutate
- [ ] Allow auth openers

## App (frontend)

- [ ] Public view hides compose
- [ ] Sign-in CTA
## PR

- [ ] Branch + PR when started
