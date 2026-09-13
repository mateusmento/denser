# 39 — Empty auto-end grace

**Epic:** W1 polish / dogfood  
**Chunk:** Meetings lifecycle  
**Layer:** api (+ thin app leave wire)  
**Domain:** [MEETINGS.md](../../../docs/MEETINGS.md)  
**Status:** done  
**Blocked by:** 03  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

When the last active attendee leaves a **live** Meeting, wait a grace (~30–60s, env default 45) before End. Rejoin during grace cancels. Auto-end runs the same post-meeting jobs as Host End. App must call `leaveMeeting` on Leave (today it only disconnects LiveKit).

**Owns:** delayed empty-end job, cancel on join, leave API from in-call UI.

**Must not touch:** Notes LLM, live captions STT.

## Decision

- Default grace **45s** via `MEETING_EMPTY_AUTO_END_GRACE_SECONDS` (clamp 5–300).
- Durable via **pg-boss** queue; in-process timer fallback when boss is down (tests).
- Worker re-checks `live` + `active === 0` before ending.

## Deliverable

- [x] Leave empty → schedule auto-end; rejoin → cancel
- [x] Auto-end → status ended + post-meeting jobs + LiveKit deleteRoom
- [x] Host End cancels pending grace job
- [x] In-call Leave calls `apiClient.leaveMeeting`
- [x] Unit coverage for grace clamp

## Done when

Last person leaves → meeting stays live for grace → ends if still empty; someone rejoining prevents end.
