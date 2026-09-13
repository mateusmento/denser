# Git Commit Message Examples

## Good vs Bad

### Bad
```
Added new feature for live captions in meetings app
This adds the ability to show real-time captions during video calls.
It uses the LiveKit SDK and connects to the media intelligence service.
```

### Good
```
feat(app): add live captions composable

Implements useLiveCaptions.ts for real-time caption streaming.
Wire up to MeetingInCallContainer with sync functionality.

Closes #342
```

## More Examples

### Bug Fixes
```
fix(api): resolve empty auto-end grace period issue

Add timeout handling in run-notes-job.ts to prevent premature meeting closure.
Update pg-boss job configuration for proper queue processing.

Fixes #39
```

### Refactoring
```
refactor(meetings): simplify live kit session composable

Extract useMeetingLiveKitSession.ts to reduce coupling with document sync.
Improve testability by isolating LiveKit session logic.
```

### Performance
```
perf(api): optimize notes job queue processing

Update queues.ts to use priority-based job scheduling.
Reduce pg-boss worker memory footprint by 30%.
```

### Documentation
```
docs(livekit): update local development setup

Add LIVEKIT-LOCAL.md with docker-compose configuration and build instructions.
Include troubleshooting steps for common connection issues.
```

## Commit Message Checklist

- [ ] Type is one of: feat, fix, docs, style, refactor, perf, test, chore
- [ ] Scope identifies affected area (optional but recommended)
- [ ] Subject is under 50 characters
- [ ] Subject uses imperative mood ("add" not "added")
- [ ] No period at end of subject line
- [ ] Body explains why and how (if needed)
- [ ] Footer includes breaking changes or issue references
- [ ] Message is concise and focused

