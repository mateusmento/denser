# 50 — Meeting audit — plan to improve Denser meetings

**Branch audited:** agent/recording-platform-01-location
**Audit date:** 2026-12-19
**Scope:** packages/app/src/features/meeting, docs/MEETINGS.md, docs/ui-surfaces/meeting-room.md
**Status:** open

## What exists today

19 files in packages/app/src/features/meeting. Containers: MeetingRoomContainer.vue (307 lines) is the composition point — there is no top-level MeetingContainer.vue. MeetingInCallContainer.vue (103 lines). Composables: useMeetingLiveKitSession.ts, useLiveCaptions.ts. Lib: incall-layout.ts and its only test. Presentationals: MeetingLobbyPanel.vue, MeetingInCallPanel.vue, MeetingInCallControls.vue, MeetingCaptureToggles.vue, MeetingHistoryPanel.vue, MeetingTile.vue. Working: room read/list/start/join/end, capture settings PATCH with version, lobby phases loading/error/idle_host/idle_guest/live_knock/live_open, LiveKit join with camera+mic by default, speaker/grid layout with pinning and speaking detection, recording as intent flags only (actual recording in features/recording), captions local-only Web Speech API en-US behind a flag.

## Gaps

1. Knock/admit half-wired (highest priority): waiting_admit UI/type exist but MeetingRoomContainer.vue never produces it; Ask to join just calls join, 403 is the only signal; no host admit/deny UI, attendees hardcoded [].
2. No live room-state subscription: lobby depends on polling listMeetings; history refreshes on 2s interval only while transcription/notes job pending.
3. Fragile LiveKit handling: no reconnect beyond manual Retry, leave() reports error phase "You left the meeting.", displayName accepted but never used, camera/mic publish unconditionally with no pre-join device check.
4. Capture flags-only: toggling Record/Transcribe PATCHes intent but nothing verifies recording started/stopped; version conflict is generic error + refresh.
5. Very thin tests: only 2 cases for pure layout projection.
6. Docs drift: docs/MEETINGS.md and docs/ui-surfaces/meeting-room.md are Draft; meeting-room.md references lib/meetings/screen-share.ts etc. that do not exist under features/meeting.
7. Missing: scheduling, create/edit/delete, invitations, recurring meetings, breakout rooms, watch-only join, chat/reactions/hand-raise, participant management, device selection, network-quality handling.

## Plan

- Phase 1 — Reconcile knock/admit: decide contract, make container produce waiting_admit, add host admit/deny UI and pending-knock list, replace hardcoded attendees, add tests. Includes the join-policy settings UI (see amendment below).
- Phase 2 — Live room state: replace lobby polling with a live subscription.
- Phase 3 — Harden LiveKit: reconnect/retry with backoff, distinct permission vs network errors, pre-join device check, fix leave() error phase, use or remove displayName.
- Phase 4 — Make capture verifiable: confirm recording started/stopped, surface real state in-call, improve version-conflict handling.
- Phase 5 — Scheduling and room management: create/edit/delete, scheduling (scheduledAt/durationMinutes currently display-only), invitations, host permissions; decide recurring/breakout/watch-only scope.
- Phase 6 — Tests and docs: tests for containers, LiveKit session, lobby phases, knock flow, capture version handling; update both docs to match code and remove Draft status.

## Done when

Knock/admit works end to end with tests; lobby reflects live room state without manual refresh; dropped LiveKit connection recovers or fails with clear actionable error; recording state in-call matches actual recording state; docs match implemented file tree.

## Phase 1 amendment — join-policy settings UI (2026-12-20)

**Gap found while reviewing PR #40:** `MeetingJoinPolicy` (`"open" | "knock"`) existed on `MeetingRoomView` and in `CreateMeetingRoomInput` / `PatchMeetingRoomInput` (versioned, host-only via `patchMeetingRoom`), but there was no UI anywhere to change it — no meeting preferences/config UI and no context-menu settings. A knock room could only be created with `joinPolicy: "knock"` or flipped via the API directly, so the knock/admit flow was unreachable from the app. This belongs in Phase 1: knock/admit is not usable without a way to turn it on.

**Implemented on branch `agent/meeting-50-knock-admit` (PR #40):** host-only "Knock to join" switch in the meeting lobby, next to the capture toggles (`MeetingJoinPolicyControl.vue`, mirroring `MeetingCaptureToggles.vue`: local mirror so the switch does not snap back before the PATCH settles). The container patches via versioned `patchMeetingRoom` with the same optimistic update + rollback + toast pattern as the capture toggles; the lobby phase recomputes from `room.joinPolicy`, so guests flip between `live_open` and `live_knock` immediately. Guests never see the control. A guest already waiting stays `waiting_admit` if the host flips knock to open — flipping the policy does not admit anyone already waiting; the host must still admit them.

**Tests:** `lobby-view.test.ts` grew from 7 to 14 cases — toggle, label, guest phase flip, host phase unchanged, waiting guest stays waiting, patch payload `{ joinPolicy, version }`, optimistic update only changes the policy. All 14 pass in a local Node 24 harness. Not typechecked/built here; run `pnpm typecheck` and the app/API tests before merging.

**Out of scope (noted, not done):** no join-policy picker in the room-creation flow — creation lives outside `features/meeting` — and no Deny button (admit-only, as in Phase 1).
