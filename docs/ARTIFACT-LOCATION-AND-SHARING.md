# Artifact location & sharing (deferred platform)

**Status:** Parking lot — grilled alongside Recording (2026-09-09); **not** owned by the video-recording capture cut.  
**Issue pack:** [.scratch/recording-platform/](../.scratch/recording-platform/CHUNKS.md)  
**Related:** [ARTIFACTS-AND-SPACES.md](./ARTIFACTS-AND-SPACES.md) · [VIDEO-RECORDING.md](./VIDEO-RECORDING.md) · [ATTACHMENTS.md](./ATTACHMENTS.md) · [PHILOSOPHY.md](./PHILOSOPHY.md)

These topics came up while designing **Recording** artifacts. They apply broadly and must not bloat the composer capture / Recording-object spec. Implement as separate platform work.

---

## Library naming

**Library** is a preferred product term for browsing what lives in a space (stronger than Gallery). **This Space** chrome may evolve toward Library language later. Recordings filed in a space appear there like other artifacts; conversation/document-located recordings do not auto-flood that browse surface.

---

## Public-facing share (artifacts & spaces)

**Status:** grilled direction (2026-09-09) — not implementation yet. Distinct from Space **visibility** in [ARTIFACTS-AND-SPACES.md](./ARTIFACTS-AND-SPACES.md).

### Definitions

| Concept | Means | Does not mean |
| --- | --- | --- |
| Space **visibility** | Membership gate: `public` folder vs `private` workspace / sealed room | “Anyone with a link can open this” |
| **Public-facing** | Deliberate **publish** so outsiders can open a space and/or a space-filed artifact via share | Flipping Space `visibility` to `public` |

### Model

1. **Separate from visibility (P1).** Publish never changes Space `visibility`. Private→public visibility stays forbidden.
2. **Audience (P2).** Anyone with the link — **anonymous OK** (“share to the world”).
3. **What publishes (P3).** **Spaces** and **space-filed artifacts** (`locationKind = space` or personal-home root). Conversation/document-located artifacts cannot (Q4). Kinds opt into a public viewer as they ship; **Recording** is the first polished case.
4. **Who toggles (Q9).** Personal home / personal folder: **owner/creator**. Private workspace spaces: **canManage** only.
5. **Inheritance.** Nested spaces under a public-facing space are public-facing. **Artifacts are not auto-public** when their parent space is — each artifact needs its own publish (or remains member-only).
6. **ACL.** Membership ACL stays on **spaces**. Public-facing is an extra open gate for published subjects, not a second membership system. Artifact-in-artifact has no independent ACL.
7. **Anonymous viewers (P4).** **Read-only.** Comment / react require sign-in; then Recording Q8 applies to authenticated openers.
8. **Revoke (P5).** Same actors as Q9 may **unpublish** anytime. Outsider links stop resolving; members unchanged. Unpublishing a space does **not** cascade-clear child artifact flags. Nested spaces that only **inherited** public-facing lose it when the ancestor unpublishes.
9. **Field / link (P6).** `publicFacing` (boolean or equivalent) on **space** and on **artifact**. Public URL uses an **unguessable share token** (not raw id alone). v1: clear token on unpublish; rotate-on-republish optional later.
10. **Spaces-in-artifacts (deferred).** If adopted, those contained spaces are excluded from Library public share.

### Grill log (public-facing)

| # | Topic | Status |
| --- | --- | --- |
| P1 | Public-facing vs Space `visibility` | **A** — separate from visibility |
| P2 | Audience | **A** — anyone with the link (anonymous OK) |
| P3 | What can be published | **A** — spaces + space-filed artifacts |
| P4 | Viewer capabilities | **A** — anonymous read-only; social needs auth (default; amend anytime) |
| P5 | Revoke / unpublish | **Locked** — Q9 actors; no artifact cascade; inherited spaces follow ancestor |
| P6 | Field / link shape | **Locked** — `publicFacing` + unguessable token |

---

## Artifact `location` (replace parallel FKs)

**Decision (grill L1 → A):** Replace artifact `space_id` with an explicit location:

| Field | Meaning |
| --- | --- |
| `locationKind` | `space` \| `artifact` \| null |
| `locationId` | Target space id or host artifact id; null when kind is null |
| `root_space_id` | **Decision (grill L2 → A):** always set when the artifact resolves into a workspace/space tree — including when `locationKind = artifact` (copy/derive from the host’s root). Enables tenant-scoped queries without walking the host every time. Null only for true personal-home roots with no space ancestry. |

| `locationKind` | Lives where | Appears in Library / This Space? | `root_space_id` |
| --- | --- | --- | --- |
| `space` | Filed in that space | Yes | That space’s root (or self if root) |
| `artifact` | Contained by host (conversation, document, …) | No (unless later filed / Save to Library) | **Host’s** `root_space_id` (required when host is in a tree) |
| null | Personal home (root artifact) | Home root list | null |

**Intent:** one place answers “where does this live?” — no competing `space_id` + `conversation_id` / etc. Spaces themselves keep parent **`space_id`** (space→space nesting unchanged).

Prefer columns at rest (not a single `"space:uuid"` string) for indexing and FK/check constraints. URI form optional at API edges.

**Host allowlist (grill L3 → A, amend 2026-09-11):** `locationKind = artifact` may point at **conversation**, **document**, **recording**, or **meeting_room**. Recording/meeting_room hosts are for **Notes** Documents ([NOTES-TRANSCRIPTION-MEETINGS.md](./NOTES-TRANSCRIPTION-MEETINGS.md)). Other kinds still opt in explicitly.

**Depth / cycles (grill L4 → C refined):** No hard max depth. Integrity only: reject **self-host** (`locationId` must not equal the artifact’s own id) and **cycles** in the `locationKind = artifact` chain. Birth paths (composer → conversation, insert → document, + New → space) never create cycles in practice; the check is a write-time invariant for move/refile APIs and future hosts, not a product depth policy.

#### Why depth came up (implementers — not a product cap)

A max-depth rule was considered because **ACL lives on spaces**, not on artifact containment. Resolving “who can open this?” for a `locationKind = artifact` row means walking hosts until a space-filed (or home) ancestor appears; the same walk validates / repairs denormalized `root_space_id` after moves. Deep or cyclic chains make that walk expensive or undefined.

That is an **implementation / expansion concern**, not a reason to ban nesting in the product model:

| Today (L3 allowlist) | Later (if hosts expand) |
| --- | --- |
| Conversation / document hosts are themselves space-filed (or home) → create paths stay **effectively depth 1** | New host kinds or “move under artifact” APIs can deepen the chain |
| Cycle risk is mainly buggy refile/move writers | Same — keep self-host + cycle rejection on every location write |
| No product UI builds Recording → Doc → Recording | If that becomes intentional, revisit soft depth, ancestry cache, or walk budgets — don’t invent a hard depth policy preemptively |

When growing the host allowlist (L3), treat **host-chain walk for ACL + `root_space_id`** as part of the expansion design, alongside kind-specific Files/embed UX.

**Save to Library / refile (grill L5 → locked from Recording Q3):** Set `locationKind = space`, `locationId = target space` (default parent space, optional picker). Keep / recompute `root_space_id` for that space. Host keeps its **reference** attachment/embed; no second blob copy; location is singular (not dual-filed).

**Migration (grill L6 → A):** Mechanical map from today’s columns:

| Today | After |
| --- | --- |
| `space_id IS NOT NULL` | `locationKind = space`, `locationId = space_id` |
| `space_id IS NULL` (personal-home root) | `locationKind = null`, `locationId = null` |
| `root_space_id` | Unchanged |

Drop artifact `space_id` once writers/readers use location. No backfill of conversation-located rows yet — those appear when Recording (and peers) start writing `locationKind = artifact`.

**DM as host (grill L7 → locked from Recording Q14):** Yes. A DM is a **conversation**, so it is an allowed host. Contained artifact: `locationKind = artifact`, `locationId = dm conversation id`, `root_space_id` = that DM’s workspace root.

**Deferred:** spaces-inside-artifacts unless cheap. Recording may land before every legacy row is migrated, but the **target model is L1 → A**, not a permanent `hostArtifactId` sidecar.

### Grill log (location)

| # | Topic | Status |
| --- | --- | --- |
| L1 | Schema shape | **A** — `locationKind` + `locationId` replaces artifact `space_id` |
| L2 | Contained tenancy | **A** — `root_space_id` required from host when in a tree |
| L3 | Host allowlist | **A** — only **conversation** and **document** (expand later per kind) |
| L4 | Cycles / depth | **C refined** — no max depth; reject self-host + cycles only |
| L5 | Save to Library / refile | **Locked** — from Recording Q3: refile to space; refs remain; no copy |
| L6 | Migration | **A** — map `space_id` → location columns; keep `root_space_id` |
| L7 | DM as host | **Locked** — from Recording Q14: DM = conversation host; `root_space_id` = workspace root |

---

## Uploaded Video as artifact kind

**Deferred separately** from Recording. Composer **file upload** of video stays a **regular attachment that owns its blob** ([ATTACHMENTS.md](./ATTACHMENTS.md)). Denser is not a general Drive for “upload everything into Library.” Media uploads reuse the attachment graph in conversations and (later) documents.

---

## Changelog

| Date | Change |
| --- | --- |
| 2026-09-09 | Public-facing formalized (P1–P6); P4–P6 accepted as defaults — amend anytime |
| 2026-09-09 | P3 → A: spaces + space-filed artifacts publishable (not auto from parent space) |
| 2026-09-09 | P2 → A: anyone with link (anonymous); from prior “share to the world” |
| 2026-09-09 | P1 → A: public-facing ≠ Space visibility; start formalization (Q4/Q9 carried) |
| 2026-09-09 | Document depth/ACL walk concern under L4 (implementer note; still no max-depth product rule) |
| 2026-09-09 | L4 → C refined: no max depth; self-host + cycle checks only (depth was defensive, not product) |
| 2026-09-09 | L5 / L7 locked from Recording Q3 / Q14; L6 → A migration map |
| 2026-09-09 | L3 → A: host allowlist = conversation + document only |
| 2026-09-09 | L2 → A: `root_space_id` required when contained under a host in a space tree |
| 2026-09-09 | L1 → A: replace artifact `space_id` with `locationKind` + `locationId` (+ keep `root_space_id` for tenancy) |
| 2026-09-09 | Parking lot split out of VIDEO-RECORDING.md (Library, public-facing, location, Video artifact deferral) |
