#!/bin/bash

# Git Commit Message Generator
# Usage: ./generate-commit-msg.sh --type feat --scope api --subject "add feature"

TYPE="${1:-feat}"
SCOPE="${2:-}"
SUBJECT="${3:-}"
BODY="${4:-}"
FOOTER="${5:-}"

if [ -z "$SUBJECT" ]; then
    echo "Usage: $0 --type <type> --scope <scope> --subject 'subject line' [--body 'body text'] [--footer footer]"
    echo ""
    echo "Types: feat, fix, docs, style, refactor, perf, test, chore"
    echo "Example: $0 --type feat --scope api --subject 'add live captions'"
    exit 1
fi

# Generate commit message
if [ -n "$BODY" ]; then
    COMMIT_MSG="$TYPE($SCOPE): $SUBJECT

$BODY

$FOOTER"
else
    COMMIT_MSG="$TYPE($SCOPE): $SUBJECT

$FOOTER"
fi

echo "=========================================="
echo "Generated Commit Message:"
echo "=========================================="
echo "$COMMIT_MSG"
echo "=========================================="
echo ""
echo "To use this commit message:"
echo "  git add <files>"
echo "  git commit -m \"$COMMIT_MSG\""
