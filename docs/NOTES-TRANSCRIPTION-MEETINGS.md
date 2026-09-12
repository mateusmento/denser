# Notes, Transcription, and Meetings

**Status:** Locked (grill 2026-09-11) — program waves below  
**Related:** [MEETINGS.md](./MEETINGS.md) · [VIDEO-RECORDING.md](./VIDEO-RECORDING.md) · [ADR 0003](./adr/0003-recording-media-intelligence-rust.md) · [ADR 0004](./adr/0004-transcription-jobs-pg-boss.md) · [ARTIFACT-LOCATION-AND-SHARING.md](./ARTIFACT-LOCATION-AND-SHARING.md)

Unified product model for **Transcription** (raw timed cues), **Notes** (LLM Document), and how they attach to **Meeting rooms / Meetings** and standalone **Recordings**.

---

## Vocabulary

| Term | Kind | Role |
| --- | --- | --- |
| **Meeting room** | Artifact `meeting_room` | Durable place; hosts Notes Documents; lists Meeting history |
| **Meeting** | Domain occurrence (not an artifact) | Hub: links → Recording? / Transcription? / Notes? |
| **Recording** | Artifact `recording` | Media blob; may share a Transcription with its Meeting; hosts Notes when **no** Meeting |
| **Transcription** | Domain entity (not an artifact) | First-class cues + status + source; shared by Meeting and/or Recording |
| **Notes** | Document + Notes document type | LLM output from a Transcription; cites cues via TipTap `timed-cue` |

---

## Graph

```text
Meeting room (artifact)
  ├── settings: record_session / transcribe / generate_notes (defaults)
  ├── Notes Documents (locationKind=artifact, locationId=room) …
  └── Meeting* (occurrence)
        ├── overrides: same toggles
        ├── → Recording?     (optional artifact)
        ├── → Transcription? (domain)
        └── → Notes?         (Document hosted on room)

Standalone Recording (no Meeting)
  ├── → Transcription
  └── Notes Document (locationKind=artifact, locationId=recording)
```

**Invariants**

1. **Notes always require a Transcription** (`origin` → transcription id).  
2. **Meeting** is the hub for meeting-scoped outputs (not Recording as Notes host in that path).  
3. Recording may **point at the same** Transcription as its Meeting.  
4. LiveKit live captions ≠ Transcription SoT by default; whisper-rs preferred when audio/Recording exists.  
5. Meeting transcription / Notes are **not** on-demand after the fact without capture — toggles must be set **before/during** the Meeting.

---

## Transcription (domain)

| Field | Notes |
| --- | --- |
| id | TranscriptionId |
| status | `none` \| `pending` \| `ready` \| `failed` |
| source | `whisper` \| `livekit_captions` (captions as SoT deferred / flagged) |
| segments[] | `{ cueId, start, end, text }` — **`cueId` stable UUID** |
| createdAt / updatedAt | |

**Migration:** Replace `recording.transcription_status` / `transcription_segments` with `recording.transcriptionId` → this entity (backfill existing rows).

**Jobs:** Postgres + **pg-boss** ([ADR 0004](./adr/0004-transcription-jobs-pg-boss.md)). Enqueue in the same transactional boundary as marking `pending`.

**ASR:** Rust media-intelligence + **whisper-rs** ([ADR 0003](./adr/0003-recording-media-intelligence-rust.md)). Stub OK until the service lands.

---

## Notes (Document)

| Concern | Lock |
| --- | --- |
| Artifact | `kind = document` + Notes **document type** |
| Generate | **One** on-demand (or post-meeting job) action — not three flavors |
| Default body | Clean prose + key points / takeaways / decisions / actions |
| Model | **LLM over this Transcription** (v1) — not workspace RAG |
| Regenerate | Update **same** Notes Document (re-version / replace body) |
| Origin | `originTranscriptionId` (or property) → Transcription |
| Body marks | TipTap node **`timed-cue`** → `cueId` (+ optional cached start/end for seek) |
| Host (Meeting path) | Meeting **room** |
| Host (Recording-only) | **Recording** |
| Save to Library | Refile Notes Document to a space; leave reference from room/Recording |

**Host allowlist:** extend `locationKind = artifact` hosts to include **`meeting_room`** and **`recording`** (for Notes).

---

## Meeting capture settings

On **Meeting room** (defaults) + override per **Meeting**:

| Toggle | Meaning |
| --- | --- |
| `record_session` | Capture Recording (video and/or audio egress) |
| `transcribe` | Produce Transcription after Meeting (implies capture path) |
| `generate_notes` | Produce Notes after Transcription ready (**implies `transcribe`**) |

**After EndMeeting:** pg-boss chain as configured — attach Recording to Meeting; create/update Transcription; generate/update Notes on the room linked to the Meeting.

**Flagged (issue-level):** LiveKit captions as Transcription SoT vs **audio-only Recording** for whisper when `transcribe` without full video.

---

## Recording-only path (async Loom)

Unchanged product intent from recording-platform:

- Transcribe **on demand** → Transcription + link from Recording  
- Generate Notes **on demand** (requires ready Transcription) → Notes hosted on Recording  

---

## Program waves

| Wave | Ship |
| --- | --- |
| **W1** Meetings foundation | M0→M1: room, occurrence, LiveKit, lobby, history **shell** (empty intelligence slots OK) |
| **W2** Intelligence core | First-class Transcription; pg-boss; whisper-rs; Recording on-demand Notes + `timed-cue` |
| **W3** Meeting capture | Toggles; egress/attach; post-meeting jobs; room history filled with recording / transcription / notes |
| **W4** Ops depth | Local LiveKit compose; real whisper model path; real egress (stubs remain CI default) |

W2 ∥ W1; W3 needs both; W4 hardens media after W1–W3 seams.

**Delivery issues:** [.scratch/meetings-intelligence/](../.scratch/meetings-intelligence/)

---

## Grill log (summary)

| # | Decision |
| --- | --- |
| 1 | Notes = unified product (Meeting + Recording paths) |
| 2 | Document + document type |
| 3 | On demand (Recording path); Meeting path = pre/during toggles |
| 4 | One Notes generate (full default template) |
| 5 | LLM over transcription (not RAG v1) |
| 6 | Regenerate updates same Document |
| 7–8 | Meeting Notes on room; Recording-only Notes on Recording |
| 9–11 | Meeting hub → outputs; Transcription first-class domain |
| 12–13 | Domain entity (not artifact); dual Notes home |
| 14–15 | Stable `cueId`; TipTap `timed-cue` |
| 16 | Room defaults + per-Meeting toggles |
| 17–18 | Three waves; light Meeting intersection grill only |

---

## Changelog

| Date | Change |
| --- | --- |
| 2026-09-11 | Initial lock from grill; three-wave program |
| 2026-09-11 | W4 ops depth tickets (30–32) + Library birth (25); session pointer CURRENT.md |
