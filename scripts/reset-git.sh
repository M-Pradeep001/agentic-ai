#!/usr/bin/env bash
set -e

# Remove existing git metadata and create a fresh repository.
# Usage:
#   ./reset-git.sh                -> removes .git, creates initial commit (no remote)
#   ./reset-git.sh <remote-url>  -> also adds remote origin and pushes main

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$REPO_ROOT"

echo "Working in: $REPO_ROOT"

if [ -d ".git" ]; then
  read -p ".git exists — remove it and continue? [y/N]: " confirm
  if [[ "$confirm" != "y" && "$confirm" != "Y" ]]; then
    echo "Aborted by user."
    exit 1
  fi
  rm -rf .git
  echo "Removed .git"
fi

git init
git add -A
# if no files staged, create an empty commit to ensure HEAD exists
if git rev-parse --verify HEAD >/dev/null 2>&1; then
  echo "Existing commits found."
else
  if git diff --cached --quiet; then
    # no files staged, create a placeholder file
    : > .gitkeep
    git add .gitkeep
  fi
  git commit -m "Initial commit"
fi

git branch -M main
echo "Initialized fresh git repo on branch 'main'"

if [ -n "$1" ]; then
  REMOTE_URL="$1"
  if git remote | grep -q '^origin$'; then
    git remote set-url origin "$REMOTE_URL"
    echo "Set origin to $REMOTE_URL"
  else
    git remote add origin "$REMOTE_URL"
    echo "Added origin $REMOTE_URL"
  fi
  echo "Pushing main to origin..."
  git push -u origin main
  echo "Push complete."
fi

echo "Done."
