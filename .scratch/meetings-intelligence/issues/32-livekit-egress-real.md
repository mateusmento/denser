# 32 — Real LiveKit egress → Recording attach

**Epic:** W4 — Ops depth (real media plane)  
**Chunk:** Capture  
**Layer:** api ∥ ops  
**Domain:** [MEETINGS.md](../../../docs/MEETINGS.md) · [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** done  
**Blocked by:** 21 · 30 · 33  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md) · [CURRENT.md](../CURRENT.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md)

## What to build

Replace `stubMeetingEgress` with LiveKit Egress (composite or track) that writes a blob and attaches a **Recording** artifact to the Meeting when `record_session` is on. Document audio-only path when `transcribe` without full video (flag already noted).

**Owns:** egress adapter, env/config for egress, attach Recording on stop/end.

**Must not touch:** Notes LLM; gallery UX.

## Deliverable

- [x] `createMeetingEgressFromEnv` returns real adapter when LiveKit + `LIVEKIT_EGRESS=1` + S3 config present
- [x] Start/stop egress with Meeting lifecycle (start on StartMeeting; stop/attach on End)
- [x] Recording artifact created + linked on Meeting room (`locationKind=artifact`)
- [x] Post-meeting transcription job can read the Recording blob (∥ 22 · 31) — same storageKey / S3 path
- [x] Compose: Redis + `livekit-egress` under media profile

## Done when

End a Meeting with `record_session` → Recording appears on Meeting / room history; optional transcribe chain can run against it.

**Enable:** `LIVEKIT_EGRESS=1` + S3 credentials + `pnpm media:up` (includes egress worker).
