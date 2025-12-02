#!/usr/bin/env bash
set -e

# Ensure inside a git repo
if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  echo "Not a git repository. Initialize first: git init"
  exit 1
fi

# Create initial commit if none exists
if ! git rev-parse --verify HEAD >/dev/null 2>&1; then
  echo "No commits found — creating initial commit."
  git add -A
  git commit -m "Initial commit"
fi

# Rename current branch to main
git branch -M main

# Check remote origin
if git remote | grep -q '^origin$'; then
  echo "Remote origin exists: $(git remote get-url origin)"
else
  echo "Remote 'origin' not found. Add it with:"
  echo "  git remote add origin https://github.com/<user>/<repo>.git"
  exit 1
fi

# Push to remote
echo "Pushing 'main' to origin..."
git push -u origin main
echo "Done."
