# .scratch

Local effort trackers for agent-parallel work (see denser `issue-tracker-local` convention).

| Effort | Path |
| --- | --- |
| Messaging | [messaging/](./messaging/) — [COVERAGE.md](./messaging/COVERAGE.md) (api+app matrix), [map.md](./messaging/map.md), [PR-POLICY.md](./messaging/PR-POLICY.md), [issues/](./messaging/issues/) |
| Recording platform | [recording-platform/](./recording-platform/) — [CHUNKS.md](./recording-platform/CHUNKS.md), [map.md](./recording-platform/map.md), [issues/](./recording-platform/issues/) (location, public-facing, Recording artifact, Files, player, social, transcription) |
| Meetings + intelligence | [meetings-intelligence/](./meetings-intelligence/) — [CURRENT.md](./meetings-intelligence/CURRENT.md), [CHUNKS.md](./meetings-intelligence/CHUNKS.md), [map.md](./meetings-intelligence/map.md), [issues/](./meetings-intelligence/issues/) |
| Version-conflict retry | [version-conflict-retry/](./version-conflict-retry/) — [map.md](./version-conflict-retry/map.md), [issues/](./version-conflict-retry/issues/) (command-layer 409 policy — investigation) |

Not a substitute for `docs/` domain specs — tickets point at docs and freeze seams in `interfaces.md`.

**Long sessions:** opencode agents should [hand off](./messaging/map.md#session-handoff-opencode--long-runs) around 70k–80k tokens rather than continue in a degraded context.
