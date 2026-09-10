# 22 — Conversation Files square grid layout

**Epic:** D — Files + tiles  
**Chunk:** D0 UI  
**Layer:** app  
**Domain:** [VIDEO-RECORDING.md](../../../docs/VIDEO-RECORDING.md) · messaging Files pane  
**Status:** resolved  
**Blocked by:** messaging 21 (Files pane)  
**Branch:** `agent/recording-platform-01-location`  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md) — deep modules, thin handlers.
- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md) — presentational/container; Storybook for presentationals.

## What to build

Files pane: square-cell grid with border; icons for non-images; image thumbnails when available. Regular attachments only required for this ticket.

**Owns:** Files pane presentational grid.

**Must not touch:** Recording-ref rows (24); player.

## API (backend)

_N/A_

## App (frontend)

- [x] Square grid cells
- [x] Icon placeholders
- [x] Image thumbs if URL exists
- [x] Storybook
## PR

- [ ] Branch + PR when started
