# Meetings + intelligence — delivery chunks

**Domain:** [NOTES-TRANSCRIPTION-MEETINGS.md](../../docs/NOTES-TRANSCRIPTION-MEETINGS.md) · [MEETINGS.md](../../docs/MEETINGS.md) · [VIDEO-RECORDING.md](../../docs/VIDEO-RECORDING.md)  
**ADRs:** [0003](../../docs/adr/0003-recording-media-intelligence-rust.md) · [0004](../../docs/adr/0004-transcription-jobs-pg-boss.md)  
**Issues:** [issues/](./issues/) · [map.md](./map.md)

Three waves. **W2 ∥ W1**; **W3** needs both.

```text
W1  Meetings foundation (M0→M1)
W2  Intelligence core (Transcription, pg-boss, whisper, Recording Notes)
W3  Meeting capture (toggles, egress, post-meeting jobs, history filled)
```

---

## Wave 1 — Meetings foundation

| Tickets | Layer | Reviewer sees |
| --- | --- | --- |
| **01** → **02** → **03** | api | Room + Meeting schema/contracts/API |
| **04** ∥ **05** | api ∥ app | LiveKit credentials ∥ lobby / room chrome |
| **06** → **07** | app | In-call M1 surface → history shell |

**Done when:** Create room, Start/End, join LiveKit A/V, list Meetings (empty intelligence columns OK).

---

## Wave 2 — Intelligence core

| Tickets | Layer | Reviewer sees |
| --- | --- | --- |
| **10** → **11** | api | First-class Transcription + migrate Recording columns |
| **12** → **13** | api | pg-boss enqueue/workers |
| **14** → **15** | rust ∥ api | whisper-rs service ∥ provider adapter (stub→real) |
| **16** → **17** → **18** → **19** | full | Notes type + generate ∥ timed-cue ∥ Recording Notes UI |


**Done when:** On-demand Recording → Transcription (whisper or stub) → Notes Document on Recording with cue cites; durable pg-boss jobs.

---

## Wave 3 — Meeting capture

| Tickets | Layer | Reviewer sees |
| --- | --- | --- |
| **20** | api | Room/Meeting capture toggles |
| **21** → **22** | api | Egress/attach Recording → post-meeting job chain |
| **23** | app | Room history: Meeting + recording + transcription + notes |
| **24** | full | Live captions UX (optional; SoT flag documented) |
| **39** | api ∥ app | Empty auto-end grace after last leave |
| **40** | rust ∥ api | Notes via media-intelligence (`/v1/notes`) |
| **41** | app | Wire live captions strip (Web Speech) |

**Done when:** Configured Meeting ends → Recording?/Transcription/Notes linked; room view shows them.

---

## Wave 5 — Intelligence depth

Transcription/Notes hardening from the W5 investigation pass. **42 first** (enables long-ASR correctness); 43 → 44 is the captions-SoT chain; 45–48 Notes quality; 49 ops hygiene.

| Tickets | Layer | Reviewer sees |
| --- | --- | --- |
| **42** | rust ∥ api | Async transcription + whisper resume (no pg-boss expiry on long audio) |
| **43** → **44** | rust ∥ ops ∥ api | LiveKit Agents STT → captions as Transcription SoT (`livekit_captions`) |
| **45** ∥ **46** | rust ∥ app | Per-claim cue cites ∥ LLM hardening + honest status |
| **47** | api | Notes ownership + idempotent enqueue + source truth |
| **48** | rust | Extractive notes quality (drop keyword greps) |
| **49** | api ∥ rust | Resolve-error surfacing, orphan GC, whisper concurrency, fallback policy |

**Done when:** Long recordings transcribe reliably (resume, no expiry); captions can be SoT; Notes cite per-claim cues with honest LLM/extractive status.

---

## Wave 4 — Ops depth (real media plane)

Stubs from W1–W3 stay valid for CI. This wave makes **dogfood A/V + ASR + capture** real.

| Tickets | Layer | Reviewer sees |
| --- | --- | --- |
| **25** | app | Gallery tile + **+ New → Meeting room** (Library birth) |
| **30** | ops ∥ docs | Local LiveKit compose + env runbook |
| **31** | rust | Real whisper-rs when model path set (stub default) |
| **33** | ops | media-intelligence Docker image + Compose; generated LiveKit keys |
| **32** | api ∥ ops | Real LiveKit egress → Recording attach |

**Done when:** Dev can `compose up` LiveKit, join real A/V; optional whisper model produces real cues; `record_session` attaches a Recording.

**Session pointer:** [CURRENT.md](./CURRENT.md)

---

## Deferred

- Workspace RAG for Notes
- Multiple Notes flavors / document types
- LiveKit captions as default Transcription SoT (flag in **24**)
- Force-mute / remaining in-call chrome TBD in MEETINGS.md
