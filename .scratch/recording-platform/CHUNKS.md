# Recording platform — delivery chunks

Logical **product epics** for artifact location, public-facing share, Recording objects, Files UI, player, social, and transcription. Specs: [ARTIFACT-LOCATION-AND-SHARING.md](../../docs/ARTIFACT-LOCATION-AND-SHARING.md) · [VIDEO-RECORDING.md](../../docs/VIDEO-RECORDING.md) · [ATTACHMENTS.md](../../docs/ATTACHMENTS.md).

Tickets live in [issues/](./issues/). Parallel lanes must respect **Blocked by**.

---

## Wave overview

```text
Wave 0  A01–A03  Location schema + contracts + API
   │
   ├─► Wave 1a  B08–B09 then B10–B13   Public-facing     ║ parallel
   ├─► Wave 1b  C14–C16 then C17–C21   Recording core    ║
   └─► Wave 1c  D22–D23                Files grid UI     ║ (no Recording required)
          │
          └─► Wave 2  D24–D25 (+ C15, thumbs)
                 │
                 ├─► Wave 3a  E26 then E27–E28   Video player     ║ parallel
                 ├─► Wave 3b  E29               Recording view shell
                 └─► Wave 3c  C thumbs / auto-thumb issue
                        │
                        ├─► Wave 4  F30–F34  Comments / reactions / time-coded  ║ parallel
                        └─► Wave 5  G35–G40  Transcription (on demand)
```

Capture attach (**messaging 29**) stays plain WebM until **C19** cutover.

---

## Epic A — Artifact location

| Tickets | Layer | Reviewer sees |
| --- | --- | --- |
| **01** → **02** → **03** | api | Location columns; create/read use `locationKind`/`locationId` |
| **04** | app | Filing UI / types read location |
| **05** ∥ **06** | api | Cycle/self checks ∥ host allowlist |
| **07** | api | Save-to-Library / refile command |

**Done when:** Artifacts no longer write `space_id` as SoT; location model matches the platform doc.

**Parallel after 03:** 04, 05, 06 (07 needs a consumer — Recording C18 or stub).

---

## Epic B — Public-facing share

| Tickets | Layer | Reviewer sees |
| --- | --- | --- |
| **08** → **09** | api | Publish/unpublish + token |
| **10** ∥ **11** ∥ **12** ∥ **13** | api ∥ app | Anonymous resolve ∥ Library publish UI ∥ space publish ∥ public routes |

**Blocked by:** A03 (space-filed prerequisite).  
**Done when:** Owner/canManage can publish a space-filed artifact; anonymous link is read-only.

---

## Epic C — Recording artifact + reference attachments

| Tickets | Layer | Reviewer sees |
| --- | --- | --- |
| **14** → **15** → **16** | api → full | Recording owns blob; message carries recording-ref |
| **17** ∥ **18** ∥ **19** ∥ **20** ∥ **41** | full | + New Recording ∥ Save to Library ∥ capture cutover ∥ delete rules ∥ auto thumbnail |
| **21** | full | Document insert (can lag) |

**Blocked by:** A03.  
**Done when:** Composer Record creates a Recording @ conversation + reference attachment (not plain WebM SoT).

---

## Epic D — Conversation Files + message tiles

| Tickets | Layer | Reviewer sees |
| --- | --- | --- |
| **22** ∥ **23** | app | Square Files grid ∥ timeline thumbs/icons (regular attachments) |
| **24** → **25** | app | Recording-refs in Files ∥ message recording tile + badges |

**22–23** parallel anytime (after messaging Files pane). **24–25** need C15 (+ **41** for real thumbs).

---

## Epic E — Video player

| Tickets | Layer | Reviewer sees |
| --- | --- | --- |
| **26** | app | Shared player presentational |
| **27** ∥ **28** ∥ **29** | app | Video attachments ∥ Recording dialog/route ∥ view shell slots |

**26** can start on fixtures with no Recording API.

---

## Epic F — Recording social

| Tickets | Layer | Reviewer sees |
| --- | --- | --- |
| **30** ∥ **31** | full | Comments ∥ reactions on Recording |
| **32** → **33** | app | Progress markers ∥ post-at-time + seek |
| **34** | full | Open ⇒ comment/react; anonymous read-only |

**Blocked by:** E26 + E28/E29; reuse message reactions/comments parent pattern.

---

## Epic G — Transcription

| Tickets | Layer | Reviewer sees |
| --- | --- | --- |
| **35** → **36** → **37** | api | Model → on-demand enqueue → worker/provider |
| **38** ∥ **39** ∥ **40** | app | Request UI ∥ cues↔seek ∥ authz |
| **42** | full | Regenerate transcription from Recording view |

**Blocked by:** C14. On-demand only (Q15).

**SoT:** Raw ASR cues via **whisper-rs** in a Rust media-intelligence service ([ADR 0003](../../docs/adr/0003-recording-media-intelligence-rust.md)). Job enqueue → **Postgres + pg-boss** ([ADR 0004](../../docs/adr/0004-transcription-jobs-pg-boss.md)); in-process stub OK until that lands. Stub ASR provider OK until the Rust service lands. **Rewrite** (notes / summaries / cleaner prose) is the same service, out of this pack.

---

## Deferred (not in this pack)

- Video artifact kind (uploads stay regular attachments)
- Manual thumbnail picker
- Library chrome rename
- Spaces-inside-artifacts
- Chapters / trim / analytics / CTAs
- Recording LLM rewrite (notes / summaries / cleaner prose) — same Rust service as ASR
- pg-boss enqueue + workers (replace in-process fire-and-forget)
- Rust media-intelligence / whisper-rs provider (replace stub ASR)
- **Follow-on pack:** [../meetings-intelligence/](../meetings-intelligence/) — Meetings W1 + intelligence W2/W3 (first-class Transcription, Notes)
