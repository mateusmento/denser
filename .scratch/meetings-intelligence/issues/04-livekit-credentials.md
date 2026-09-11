# 04 — LiveKit join credentials

**Epic:** W1 — Meetings foundation  
**Chunk:** M1 media  
**Layer:** api  
**Domain:** [MEETINGS.md](../../../docs/MEETINGS.md)  
**Status:** open  
**Blocked by:** 03  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md)

## What to build

Mint LiveKit access tokens for admitted participants; allocate/tear down LiveKit room with Meeting lifecycle.

**Owns:** LiveKit port + GetMeetingJoinCredentials.

**Must not touch:** In-call Vue UI (06); egress (21).

## API (backend)

- [ ] Port for LiveKit room + token
- [ ] Credentials only if live + allowed
- [ ] Tear down on EndMeeting

## App (frontend)

_N/A_
