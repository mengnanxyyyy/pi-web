#!/bin/sh
# Install the impeccable-live pre-commit guard into the real git hooks dir.
# Run:  sh scripts/install-hooks.sh
# Note: hooks live in the git dir (main repo .git/hooks — worktree-safe via
# `git rev-parse --git-path hooks`), which is not tracked; run once per clone.

root="$(git rev-parse --show-toplevel 2>/dev/null || echo .)"
hooks_dir="$(git rev-parse --git-path hooks 2>/dev/null || echo "$root/.git/hooks")"
mkdir -p "$hooks_dir"
cp "$root/scripts/pre-commit" "$hooks_dir/pre-commit"
chmod +x "$hooks_dir/pre-commit"
echo "✓ Installed pre-commit hook: $hooks_dir/pre-commit"
