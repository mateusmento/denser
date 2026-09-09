# 05 — Location self-host + cycle rejection

**Epic:** A — Artifact location  
**Chunk:** A1 integrity  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** open  
**Blocked by:** 03  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

On location writes, reject self-host and cycles in the artifact host chain. No max-depth product cap.

**Owns:** Validation in artifact location write path; tests for cycle/self.

**Must not touch:** Host allowlist (06); refile product UX.

## API (backend)

- [ ] Reject locationId === self
- [ ] Reject cycles when kind=artifact
- [ ] Clear error codes
- [ ] Unit/integration tests

## App (frontend)

_N/A_

## Reviewer notes

See implementer note on ACL walks when expanding hosts.
## PR

- [ ] Branch + PR when started
