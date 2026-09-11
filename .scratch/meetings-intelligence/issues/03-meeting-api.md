# 03 — Meeting room + Meeting API

**Epic:** W1 — Meetings foundation  
**Chunk:** M0/M1 api  
**Layer:** api  
**Domain:** [MEETINGS.md](../../../docs/MEETINGS.md)  
**Status:** done  
**Blocked by:** 02  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md)

## What to build

CRUD Meeting room; Schedule/Start/End/Join/Leave/Admit; ListMeetings; ACL via space.

**Owns:** Routes + services.

**Must not touch:** LiveKit token mint (04); UI.

## API (backend)

- [x] Create/Update/Get Meeting room
- [x] Start / End / Join / Leave / Admit / Reject
- [x] ListMeetings / GetMeeting
- [x] Empty auto-end grace hook (can stub timer)

## App (frontend)

_N/A_
