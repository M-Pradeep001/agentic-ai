Param(
  [string]$RemoteUrl
)

# Usage:
#   .\reset-git.ps1            -> removes .git, creates initial commit (no remote)
#   .\reset-git.ps1 <url>      -> also adds remote origin and pushes main

$ErrorActionPreference = 'Stop'
$RepoRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $RepoRoot
Write-Host "Working in: $RepoRoot"

if (Test-Path ".git") {
  $confirm = Read-Host ".git exists — remove it and continue? [y/N]"
  if ($confirm -ne 'y' -and $confirm -ne 'Y') {
    Write-Host "Aborted by user."
    exit 1
  }
  Remove-Item -Recurse -Force .git
  Write-Host "Removed .git"
}

git init
git add -A

# Ensure at least one commit
try {
  git rev-parse --verify HEAD | Out-Null
  Write-Host "Existing commits found."
} catch {
  if ((git diff --cached --quiet) -ne $true) {
    git commit -m "Initial commit"
  } else {
    New-Item -Path . -Name ".gitkeep" -ItemType File -Force | Out-Null
    git add .gitkeep
    git commit -m "Initial commit"
  }
}

git branch -M main
Write-Host "Initialized fresh git repo on branch 'main'"

if ($RemoteUrl) {
  if (git remote | Select-String '^origin$') {
    git remote set-url origin $RemoteUrl
    Write-Host "Set origin to $RemoteUrl"
  } else {
    git remote add origin $RemoteUrl
    Write-Host "Added origin $RemoteUrl"
  }
  Write-Host "Pushing main to origin..."
  git push -u origin main
  Write-Host "Push complete."
}

Write-Host "Done."
