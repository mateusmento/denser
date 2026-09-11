# Video recording (messaging composer)

**Status:** v1 spec — messaging cut ticket **29**  
**Related:** [ATTACHMENTS.md](./ATTACHMENTS.md) · [CONVERSATIONS.md](./CONVERSATIONS.md) · [ui-surfaces/conversation.md](./ui-surfaces/conversation.md) · [MEETINGS.md](./MEETINGS.md) (meeting recordings — separate) · [ARTIFACT-LOCATION-AND-SHARING.md](./ARTIFACT-LOCATION-AND-SHARING.md) (Library / public-facing / location — deferred platform)

---

## Goal

**Loom-like** video recordings from the message composer: camera and/or screen capture, with an optional **circular webcam overlay baked into the final video** when screen + camera are combined. The user **positions the camera circle before recording** on a live preview that matches the exported frame.

**v1 delivery:** stop → **upload as a normal message attachment** (`video/webm`) via the composer upload pipeline ([ticket 19](.scratch/messaging/issues/19-composer-attachments-app.md)).  
**Direction (post-v1):** first-class **Recording** artifact — identity, viewer, comments/reactions, filing — see [Recording as a denser object](#recording-as-a-denser-object). Uploaded files stay regular attachments. Platform location/share/Library → [ARTIFACT-LOCATION-AND-SHARING.md](./ARTIFACT-LOCATION-AND-SHARING.md).

---

## What exists today (spec + prototype)

| Source | What it says / does |
| --- | --- |
| [conversation.md](./ui-surfaces/conversation.md) | Composer action row; must **attach**, not download-only |
| [ATTACHMENTS.md](./ATTACHMENTS.md) | Recording → upload + attach (message and/or meeting anchor) |
| Ticket **29** | Capture → same upload pipeline as file attach |
| Epicstory `screen-recording.ts` | Canvas composite: `getDisplayMedia` + webcam rect + mixed audio → `MediaRecorder` → **download**; **fixed** webcam box; **no** pre-record layout UI |

Epicstory is the **compositing reference**, not the product UX. Denser adds pre-record preview, **draggable circular camera**, and **attach** instead of download.

---

## v1 user flow

```text
Composer "Record video"
        │
        ▼
┌─────────────────────────────────────┐
│  Recording setup (modal)             │
│  • Dialog opens first (no picker)    │
│  • Webcam on by default; screen off  │
│  • Floating toggles: cam · mic ·     │
│    screen · settings (devices,       │
│    system audio, mirror)             │
│  • Avatar fallback when no live video│
│  • Screen+cam: hover Edit overlay    │
│  • [Cancel]  [Start recording]       │
└─────────────────────────────────────┘
        │ Start (≥1 video source)
        ▼
┌─────────────────────────────────────┐
│  Recording                          │
│  • Same preview + baked layout        │
│  • Timer · [Stop]                     │
└─────────────────────────────────────┘
        │ Stop
        ▼
Finalize blob → composer attachment tile → upload (19) → send
```

1. User opens setup from composer action row (`record`). **Dialog opens immediately** — no `getDisplayMedia` prompt yet.
2. **Webcam** is requested by default (`getUserMedia` video). **Screen share** is opt-in via the in-preview Screen toggle (`getDisplayMedia` when enabled; cancel turns screen off, dialog stays open).
3. **Setup surface** preview modes:
   - **Avatar fallback** when no drawable webcam or screen video.
   - **Camera only** — webcam fills the preview at its **native aspect ratio** (export frame matches camera resolution).
   - **Screen only** — display capture fills the frame.
   - **Screen + camera** — screen full-bleed with **circular 1:1** webcam overlay; overlay position/size editable in setup via hover **Edit** → **Confirm** (handles hidden by default).
4. **Mic** and **system audio** (when screen is on) are independent toggles in the floating control row / settings popover.
5. **Start recording** enabled when webcam **or** screen video is live. Mic may be off.
6. **Stop** finalizes `video/webm`, hands blob to **composer upload client** (progress, cancel, tile — ticket 19).
7. User sends message; timeline shows video via attachment render (ticket 20).

No separate recording API in v1 — reuse upload + draft anchor joins.

---

## Recording setup UI (v1)

### Surfaces

| Element | Behavior |
| --- | --- |
| **Screen preview** | Canvas mirror of active capture; aspect ratio follows primary source |
| **Avatar fallback** | Current user's avatar when no live video in setup |
| **Camera circle** | Circular **1:1** webcam overlay on screen capture (combined mode only) |
| **Overlay edit** | Handles hidden by default; hover **Edit** → resize/move → **Confirm** |
| **In-preview controls** | Bottom-center: Webcam, Mic, Screen, Settings (devices, mirror, system audio) |
| **Actions** | Cancel (release tracks), Start recording (≥1 video source) |

### WYSIWYG rule

The **preview composite** and the **recording composite** must share one layout function:

```text
compositeFrame(screenFrame, webcamFrame, layout) → ImageBitmap | canvas
```

Preview: call every animation frame (or `requestVideoFrameCallback`).  
Record: same function fed into `canvas.captureStream(fps)` → `MediaRecorder`.

Avoid “DOM overlay for preview, different math for export.”

### Default layout

| Field | Default |
| --- | --- |
| Position | Bottom-left inset (e.g. 24px from edges) |
| Diameter | ~18% of min(preview width, preview height), clamped 120–220px at 1080p |
| Shape | **Circle** (v1); rounded-rect is non-goal |

Optional polish: snap to corners; remember last position in `localStorage` (session-scoped is enough for v1).

---

## Capture & compositing (implementation)

Port epicstory [`screen-recording.ts`](../../epicstory/app/src/core/screen-recording.ts) concepts with these changes:

| Concern | Approach |
| --- | --- |
| Screen | `navigator.mediaDevices.getDisplayMedia({ video: true, audio: systemAudioEnabled })` |
| Webcam | `getUserMedia({ video: true })` when cam enabled |
| Mic | `getUserMedia({ audio: true })` when mic enabled; mix with display audio via `AudioContext` → `MediaStreamDestination` |
| Composite | Offscreen or hidden `canvas` sized to **screen track settings** (`width` × `height`) |
| Webcam draw | `ctx.save(); ctx.beginPath(); ctx.arc(...); ctx.clip(); ctx.drawImage(webcamVideo, ...); ctx.restore()` |
| Optional ring | 2px semi-transparent border outside clip for contrast (draw before clip or stroke after) |
| Stream | `canvas.captureStream(30)` + mixed audio tracks |
| Codec | `video/webm;codecs=vp9` with fallback to vp8 / default |
| Cleanup | Stop all tracks, close `AudioContext`, clear rAF on cancel/stop |

### Module split (app)

| Module | Responsibility |
| --- | --- |
| `video-recording-composite.ts` | Pure layout + `drawFrame`; shared preview + record |
| `video-recording-capture.ts` | Acquire/release streams, audio mix, `MediaRecorder`, blob finalize |
| `useVideoRecordingSetup.ts` | Vue composable: state machine, position, toggles |
| `VideoRecordingSetupDialog.vue` | Preview + draggable circle + controls |
| `useMessageComposerVideoRecording.ts` | Wire composer action → dialog → upload handoff |

Meeting tile layout (`epicstory/app/src/lib/meetings/screen-share.ts`) is for **live meeting PiP**, not baked export. See [meeting-room.md](./ui-surfaces/meeting-room.md).

---

## State machine

```text
idle → acquiring_permissions → setup_preview → recording → finalizing → handing_off_upload → idle
                  │                │              │
                  └ cancel ────────┴──────────────┘
```

| State | User sees |
| --- | --- |
| `acquiring_permissions` | Spinner; browser permission prompts |
| `setup_preview` | Floating controls; avatar when no video; Start when webcam **or** screen is live |
| `recording` | Timer, pulsing record indicator, Stop |
| `finalizing` | Brief “Processing…” while blob assembles |
| `handing_off_upload` | Composer attachment tile with upload progress (ticket 19) |

Errors (permission denied, track ended, `MediaRecorder` unsupported): toast + return to idle; release tracks.

---

## Integration with attachments (v1)

| Step | System |
| --- | --- |
| Blob type | `video/webm` (mime from recorder) |
| Filename | `recording-<timestamp>.webm` |
| Upload | Same HTTP + progressive upload as ticket **18** |
| Draft anchor | `ensureDraft` + sync joins (same as file attach) |
| Send | Attachment-only send allowed (empty TipTap body) |
| Timeline | Ticket **20** — inline video player or file tile with open |

**Not v1:** Recording artifact kind, dedicated player route/dialog, thumbnail generation, transcript, time-coded comments. Platform topics (Library rename, public-facing, `location` refactor, uploaded Video artifact) — [ARTIFACT-LOCATION-AND-SHARING.md](./ARTIFACT-LOCATION-AND-SHARING.md).

---

## Explicitly out of scope (v1)

| Item | Where it goes |
| --- | --- |
| Recording **artifact** entity (permalink, viewer, comments) | [Recording as a denser object](#recording-as-a-denser-object) |
| Uploaded **Video** as its own artifact kind | Deferred — [ARTIFACT-LOCATION-AND-SHARING.md](./ARTIFACT-LOCATION-AND-SHARING.md); uploads stay regular attachments |
| Library naming / public-facing / `location` refactor | [ARTIFACT-LOCATION-AND-SHARING.md](./ARTIFACT-LOCATION-AND-SHARING.md) |
| Trim, chapters, CTAs | Later Recording polish |
| Meeting room / LiveKit egress recording | [MEETINGS.md](./MEETINGS.md) M3 |
| Server-side re-encode / HLS | Client WebM until needed |
| Mobile native capture | Desktop browser first |

---

## Recording as a denser object

**Status:** grilled direction (2026-09-09) — not implementation yet. Aligns with [PHILOSOPHY.md](./PHILOSOPHY.md). Cross-cutting location/share/Library live in [ARTIFACT-LOCATION-AND-SHARING.md](./ARTIFACT-LOCATION-AND-SHARING.md), not here.

### Shared understanding (Recording only — Video artifact deferred)

1. **Recording** is an artifact with identity, viewer, comments/reactions, and its **own blob**.
2. Birth path sets location: **+ New** → space; composer → conversation; doc insert → document. Optional **Save to Library** refiles to a space (default parent, picker OK).
3. Messages/docs link via **recording-reference attachments** that do **not** own or refcount the Recording blob. Ordinary uploads (including video files) remain **blob-owning** attachments — denser is not Drive.
4. Soft-delete message → release reference join only. Hard-delete Recording → erase its blob. Space-filed Recording survives without chat joins.
5. Open ⇒ comment/react. Transcription **on demand** (not auto). Public-facing / Library naming / `location` schema → platform doc.
6. Capture v1 stays plain WebM attach until this Recording phase ships.

**Still need your call:** ~~Q13–Q16~~ — locked to proposals below (overturn anytime).

This is where “Record video” stops being only a fancy file and becomes a **Recording** with identity — while ordinary uploads stay ordinary attachments.

### Why this matters

Loom wins because a recording is a **thing you can open and share**, not a blob stuck inside one message. In denser, that object is a **Recording artifact**: capture provenance, viewer, comments/reactions, and filing — without turning the product into a Drive for every uploaded byte.

### Recording vs ordinary video upload

| | **Recording** (this doc) | **Uploaded video file** |
| --- | --- | --- |
| How it enters | Capture dialog (composer / + New → Recording) | Composer/document **file attach** |
| Object | **Recording artifact** owns the media blob | **Regular attachment** owns the blob ([ATTACHMENTS.md](./ATTACHMENTS.md)) |
| Provenance | **Recorded at** / **recorded by** | Upload metadata only |
| Viewer / comments / transcription | First-class on the Recording | **Not** in this phase — play as normal video attachment |
| Message link | Attachment **reference** to the Recording (does **not** own or refcount the Recording’s blob) | Normal attachment join; reclaim GC applies |

**Decision (grill Q6 overturned):** Do **not** introduce a Video artifact kind now. Uploaded video = regular attachment. Defer any “Video artifact” product separately.

### Birth paths (Recording only)

| Create path | Where the Recording lives | How it shows in chat/docs |
| --- | --- | --- |
| **+ New → Recording** | Filed in the **current space** | Library / This Space browse |
| **Conversation / thread composer** | Located on that **conversation** | Message carries a **recording-reference attachment**; Files grid lists it |
| **Document insert → Recording** | Located on that **document** | Body embed + document Files (attachments-on-docs, future) |

**Save to Library (optional):** Refile Recording into a space (default parent space, optional picker). Host keeps a reference attachment/embed. No second copy. (Platform location field details → [ARTIFACT-LOCATION-AND-SHARING.md](./ARTIFACT-LOCATION-AND-SHARING.md).)

**Conversation Files UI:** Square-cell grid (thumbnail / icon + border). Recording references appear with thumbnails when available.

### Attachment reference vs blob ownership (Q7 / Q12)

Two different things share the word “attachment”:

| Kind | Owns blob? | Lifecycle |
| --- | --- | --- |
| **Regular attachment** (images, uploaded video files, PDFs, …) | **Yes** | Join **refcount** + reclaim GC ([ATTACHMENTS.md](./ATTACHMENTS.md)). Message soft-delete releases joins; blob dies only at refcount 0. |
| **Recording-reference attachment** | **No** | Points at a **Recording artifact**. Does **not** manage or refcount the Recording’s blob. Deleting/releasing the reference only drops the join to that message/doc. |

**Recording artifact** owns its blob. Hard-delete the Recording → erase store bytes. Space-filed Recording survives after all chat/doc references are gone (same idea as a document existing without message joins). Conversation-located Recording with **no remaining references** is eligible for artifact teardown (product/GC rules for that case stay with Recording delete, not attachment reclaim).

**Decision (grill Q12 refined):** Recording-reference attachments must not drive blob reclaim for Recording media. Regular attachments keep refcount GC unchanged.

### Message tile (Recording reference)

| Element | Behavior |
| --- | --- |
| **Thumbnail** | Auto frame from the Recording (**separate issue:** manual pick) |
| **Reactions / comments badges** | Collapsed reactions + comment count on the Recording |
| **Click** | Watch **dialog** (player, reactions, comments, transcription, time-coded discussion) |

### Viewer, comments, and time (Recording)

| Capability | Intent |
| --- | --- |
| Recording rewrite | Superseded by **Notes** Document — [NOTES-TRANSCRIPTION-MEETINGS.md](./NOTES-TRANSCRIPTION-MEETINGS.md) |
| Transcription | First-class domain entity linked from Recording (and Meeting). **Q15** on demand for Recording path. Implementation → ADR 0003 / 0004 |
| Reactions | On the Recording and/or at player time |
| Comments | Messaging machinery hosted on the Recording. **Q8 → A:** anyone who can **open** it may comment/react |
| Time links in comments | Seek the player |

| Context | Default open |
| --- | --- |
| Space-filed | **Route** — watch page |
| Conversation | **Dialog** |
| Document | **Embed** + Files list; dialog for full social/transcript (**Q10 → C**) |

Public-facing formalization → [ARTIFACT-LOCATION-AND-SHARING.md](./ARTIFACT-LOCATION-AND-SHARING.md#public-facing-share-artifacts--spaces) (**Q4**, **Q9**, **P1–P6**).

### Comments host (Recording)

Reuse messaging/reactions with `parentKind` + `parentId` (e.g. `recording`). Do not hang file attachments *on* the Recording itself — the media *is* the artifact.

### Loom comparison (Recording-focused)

| Layer | Loom | Denser direction |
| --- | --- | --- |
| Capture | Cam / screen / both | Composer + **+ New → Recording** (v1 capture largely done) |
| Deliver | Shareable recording object | **Recording artifact** + reference from messages/docs; optional Save to Library |
| Watch | Dedicated viewer | Route and/or dialog; transcription, reactions, comments, time-coded discussion |
| Reach | Public / gated links | Platform public-facing when space-filed — see location/sharing doc |
| Library | Personal + workspace library | Space-filed Recordings among other artifacts — naming in location/sharing doc |
| Uploaded files | Often first-class media | **Stay regular attachments** (not Drive) |

### Delete (messages vs Recording)

- Messages: **soft-delete** + release joins (shipping today).
- Regular attachments: reclaim when refcount 0.
- Recording-reference join release: does **not** delete the Recording blob.
- Recording hard-delete: artifact owns teardown of its blob.
- **Q11:** message delete ≠ cascade-delete Recording.

### Grill decisions log (Recording scope)

| # | Topic | Decision |
| --- | --- | --- |
| Q1 | Primary object | **Recording** artifact; + New → Recording files in space |
| Q2 | Composer Record video | Location = conversation; sent as **recording-reference** attachment; Files lists it |
| Q3 | Save to Library | **Refile** to space; host keeps reference; no copy |
| Q4 | Public before Library | **No** — only after space-filing ([sharing doc](./ARTIFACT-LOCATION-AND-SHARING.md)) |
| Q5 | Library target | Default parent space; optional picker |
| Q6 | Uploaded video | **Regular attachment** (owns blob). Video artifact **deferred** |
| Q7 | Graph | Recording-reference join → Recording id; **blob on Recording**, not on the reference attachment |
| Q8 | Comment / react | Anyone who can open the Recording |
| Q9 | Who public-facing | Personal home owner; private space canManage — [sharing doc](./ARTIFACT-LOCATION-AND-SHARING.md) |
| Q10 | Document insert | Body embed + document Files |
| Q11 | Message delete | Soft-delete + release reference join; no cascade wipe of Recording |
| Q12 | Blob lifecycle | **Recording owns blob**; reference attachments do **not** refcount that blob; space-filed Recording survives without chat joins |
| Q13 | Hard-delete Recording | **Creator** always; + **canManage** when space-filed in a private space |
| Q14 | DMs | Same Recording birth/reference rules as regular conversations |
| Q15 | Transcription | **On demand** — not automatic after capture; generate when requested. **ASR** = timed cues via **whisper-rs** (Rust service). **Jobs** = Postgres + pg-boss ([ADR 0004](./adr/0004-transcription-jobs-pg-boss.md)). **Rewrite** (notes/summaries/prose) = separate LLM step in the same Rust service — [ADR 0003](./adr/0003-recording-media-intelligence-rust.md) |
| Q16 | Time-coded social | Same train as viewer comments |

### Still open / proposed (Recording)

_None — Q13–Q16 accepted as defaults; amend if needed._

Platform topics (location rollout, public-facing, Library UI rename, Video artifact) → [ARTIFACT-LOCATION-AND-SHARING.md](./ARTIFACT-LOCATION-AND-SHARING.md).  
**Issue pack:** [.scratch/recording-platform/](../.scratch/recording-platform/CHUNKS.md) (epics A–G).

### Deferred implementation notes (Recording)

- Manual thumbnail picker: separate issue.
- Chapters, trim, CTAs, analytics — after identity + viewer + comments.
- v1 WebM-as-plain-attachment remains until Recording artifact phase; migrate capture output to Recording + reference join then.

---

## Acceptance criteria (ticket 29)

- [ ] Composer **Record video** opens setup UI (not immediate record)
- [ ] User sees **live preview** before Start (camera and/or screen)
- [ ] **Draggable circular webcam** in screen+camera mode; position reflected in exported video
- [ ] Toggles: webcam, screen, mic, system audio (graceful degrade if unavailable)
- [ ] Record / Stop with elapsed timer
- [ ] Output uploads via composer attachment pipeline — **no download-only path**
- [ ] Cancel at any pre-record stage releases camera/screen tracks
- [ ] Manual test notes: Chrome + Firefox; permission-denied path

---

## Changelog

| Date | Change |
| --- | --- |
| 2026-09-11 | Notes/Transcription/Meetings program + first-class Transcription; see [NOTES-TRANSCRIPTION-MEETINGS.md](./NOTES-TRANSCRIPTION-MEETINGS.md) |
| 2026-09-11 | Lock transcription job queue: Postgres + pg-boss ([ADR 0004](./adr/0004-transcription-jobs-pg-boss.md)); enqueue in same transactional boundary as pending status |
| 2026-09-10 | Lock Recording media intelligence: Rust service, whisper-rs ASR cues, LLM rewrite later in same service; LiveKit STT stays meeting-only ([ADR 0003](./adr/0003-recording-media-intelligence-rust.md)) |
| 2026-09-09 | Q15 amend: transcription on demand, not automatic after capture |
| 2026-09-09 | Library vs GC / blob ownership refined (Q12) |
| 2026-09-09 | Delete: soft-delete message + release joins; GC only when unreferenced (Q11; matches ATTACHMENTS) |
| 2026-09-09 | Document: body embed + Files list (Q10 → C); docs will have attachments |
| 2026-09-09 | Public-facing: personal home = owner/creator; private spaces = canManage only (Q9 refined) |
| 2026-09-09 | Comments/reactions: anyone who can open the artifact (Q8 → A) |
| 2026-09-09 | Message attach = artifact reference in attachments graph (Q7 → A) |
| 2026-09-09 | Save to Library target: default parent space, optional picker (Q5 → C) |
| 2026-09-09 | Public-facing only after space-filing (Q4 → A); ACL on spaces only; contained artifact-in-artifact has no ACL |
| 2026-09-09 | Save to Library = refile `location_id` to space; host keeps reference (Q3 → A) |
| 2026-09-09 | Location by birth (space / conversation / document); `location_id` direction; Files grid; tile badges + auto thumbnail |
| 2026-09-09 | Renamed feature from “screen recording” to **video recording** (screen share remains an input toggle) |
| 2026-09-05 | Initial v1 spec: Loom-style pre-record layout, circular cam, attach-only delivery |
