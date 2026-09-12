# 32 — Real LiveKit egress → Recording attach

**Epic:** W4 — Ops depth (real media plane)  
**Chunk:** Capture  
**Layer:** api ∥ ops  
**Domain:** [MEETINGS.md](../../../docs/MEETINGS.md) · [NOTES-TRANSCRIPTION-MEETINGS.md](../../../docs/NOTES-TRANSCRIPTION-MEETINGS.md)  
**Status:** open  
**Blocked by:** 21 · 30  
**Specs:** [CHUNKS.md](../CHUNKS.md) · [map.md](../map.md) · [CURRENT.md](../CURRENT.md)

## Agent skills

- API: [codebase-design](../../../../.cursor/skills/codebase-design/SKILL.md)

## What to build

Replace `stubMeetingEgress` with LiveKit Egress (composite or track) that writes a blob and attaches a **Recording** artifact to the Meeting when `record_session` is on. Document audio-only path when `transcribe` without full video (flag already noted).

**Owns:** egress adapter, env/config for egress, attach Recording on stop/end.

**Must not touch:** Notes LLM; gallery UX.

## Deliverable

- [ ] `createMeetingEgressFromEnv` returns real adapter when LiveKit + egress config present
- [ ] Start/stop egress with Meeting lifecycle
- [ ] Recording artifact created + linked on Meeting
- [ ] Post-meeting transcription job can read the Recording blob (∥ 22 · 31)

## Done when

End a Meeting with `record_session` → Recording appears on Meeting / room history; optional transcribe chain can run against it.
