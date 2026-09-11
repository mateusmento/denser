# 04 — LiveKit join credentials

**Epic:** W1 — Meetings foundation  
**Chunk:** M1 media  
**Layer:** api  
**Domain:** [MEETINGS.md](../../../docs/MEETINGS.md)  
**Status:** done  
**Blocked by:** 03  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md)

## What to build

Mint LiveKit access tokens for admitted participants; allocate/tear down LiveKit room with Meeting lifecycle.

**Owns:** LiveKit port + GetMeetingJoinCredentials.

**Must not touch:** In-call Vue UI (06); egress (21).

## API (backend)

- [x] Port for LiveKit room + token
- [x] Credentials only if live + allowed
- [x] Tear down on EndMeeting

## App (frontend)

_N/A_
