# 35 — Move any library artifact (no kind whitelist)

**Epic:** Library / spaces  
**Chunk:** App  
**Layer:** app  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** done  
**Blocked by:** None  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

Library **Move** must work for every artifact kind shown in the gallery — not only document/conversation. Use the existing **`refileArtifact`** API (kind-agnostic) instead of kind-specific PATCH whitelist.

**Owns:** `useArtifactCommands.moveArtifact` (and any UI that assumed doc/conv-only).

**Must not touch:** Publish rules; delete semantics.

## Deliverable

- [x] `moveArtifact` calls `refileArtifact` for all kinds (no early return on kind)
- [x] Gallery tile context menu shows **Move to** for every artifact kind (not only document/conversation)
- [x] Recording / meeting_room / document / conversation can move between spaces from gallery

## Done when

From a space gallery, Move works for meeting rooms and recordings the same as documents.
