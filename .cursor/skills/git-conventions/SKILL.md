---
name: git-conventions
description: Generate compact, concise commit messages following conventional commits and semantic versioning patterns.
disable-model-invocation: true
---

# Git Conventions

Generate **compact**, **concise** commit messages that follow these principles:

## Format

```
type(scope): subject

body (optional)

footer (optional)
```

## Type

- `feat` — new feature
- `fix` — bug fix
- `docs` — documentation only
- `style` — formatting, missing semicolons, etc.
- `refactor` — code change that neither fixes bugs nor adds features
- `perf` — performance improvement
- `test` — adding or correcting tests
- `chore` — maintenance tasks

## Scope (optional)

The area of the codebase affected:
- `api`, `app`, `ui`, `infra`, `docs`, `tests`, `ci`, etc.

## Subject Rules

1. **Max 80 chars** — first line only
2. **Imperative mood** — "fix bug" not "fixed bug"
3. **No period** at end of subject
4. **Capitalized** first letter only
5. **One sentence** describing the change

## Body Rules (when needed)

- Explain **why** and **how**, not just what
- Use **imperative** mood ("add test", not "added test")
- Reference related issues/tickets if applicable
- Keep paragraphs under 72 chars

## Footer Rules

- `BREAKING CHANGE:` for breaking changes
- `Closes #123` or `Fixes #456` for issue references
- `Refs #789` for non-blocking references

## Examples

```
feat(api): add live captions composable

Implements useLiveCaptions.ts to handle real-time caption streaming.
Wire up to MeetingInCallContainer with sync functionality.

Closes #342
```

```
fix(media-intelligence): add whisper docker build deps

Add missing dependencies to Cargo.toml for successful builds.
Update Dockerfile to include required system packages.

BREAKING CHANGE: Requires Rust toolchain >= 1.75
```

```
docs(live-captions): add policy documentation

Document LIVE-CAPTIONS-POLICY.md with usage guidelines and examples.

Refs #340
```

## Workflow

1. **Analyze changes** — review git diff or unstaged files
2. **Identify type** — categorize the change
3. **Determine scope** — which part of codebase affected
4. **Draft subject** — one line, imperative, under 80 chars
5. **Add body** — only if needed for context
6. **Add footer** — breaking changes or issue refs

## Compact Style

- Omit unnecessary words ("add", "implement", "create")
- Use action verbs directly ("add test" not "add a new test")
- Combine related changes in one commit when appropriate
- Keep subject focused on the primary change

