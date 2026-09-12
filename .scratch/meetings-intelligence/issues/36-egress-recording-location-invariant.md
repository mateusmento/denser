# 36 — Fix meeting egress Recording location invariant

**Epic:** W4 dogfood  
**Chunk:** api  
**Layer:** api  
**Domain:** [ARTIFACT-LOCATION-AND-SHARING.md](../../../docs/ARTIFACT-LOCATION-AND-SHARING.md)  
**Status:** done  

**Blocked by:** 32  
**Specs:** [CURRENT.md](../CURRENT.md)

## What to build

When LiveKit egress attaches a Recording under a Meeting room (`locationKind=artifact`), set **`space_id = null`** and keep tenant on **`root_space_id`**. Today we copy the room’s `spaceId`, which violates `artifact_location_invariant`.

**Owns:** `livekit-meeting-egress` attach path (+ small pure helper/test).

**Must not touch:** LiveKit start/stop protocol; S3 upload.

## Deliverable

- [x] Hosted Recording insert uses `spaceId: null` + host `rootSpaceId`
- [x] Unit test covers the location shape

## Done when

End Meeting with successful egress can insert the Recording without `artifact_location_invariant`.
