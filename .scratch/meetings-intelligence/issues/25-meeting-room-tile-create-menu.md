# 25 — Meeting room gallery tile + create menu

**Epic:** W1 polish — Library birth path  
**Chunk:** App surface  
**Layer:** app  
**Domain:** [MEETINGS.md](../../../docs/MEETINGS.md) · [ui-surfaces/meeting-room.md](../../../docs/ui-surfaces/meeting-room.md)  
**Status:** done  
**Blocked by:** 03 · 05  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md) · [CURRENT.md](../CURRENT.md)

## Agent skills

- App: [frontend-patterns](../../../../.cursor/skills/frontend-patterns/SKILL.md)

## What to build

Library **+ New → Meeting room** and gallery tile/open path so Meeting rooms are first-class space artifacts (parity with Document / Conversation / Recording).

**Owns:** Create-menu action, tile icon, route + room surface host, space tabs for `meeting_room`.

**Must not touch:** LiveKit SFU deploy (30); whisper model (31); egress (32).

## App (frontend)

- [x] `WorkspaceCreateAction` + menu item “Meeting room”
- [x] `createMeetingRoom` from space context → upsert, invalidate space, tab, navigate
- [x] `SpaceArtifactTile` icon for `meeting_room` + Storybook
- [x] Route `meeting_room` → `MeetingRoomView` / `MeetingRoomContainer` (lobby + history + in-call)
- [x] `openArtifact` / rename / space tab host + bar sync for `meeting_room`

## API (backend)

_N/A_ (uses existing create/get/patch Meeting room APIs)

## Done when

From a space: **New → Meeting room** creates an artifact tile; open shows lobby; tab bar tracks the room.
