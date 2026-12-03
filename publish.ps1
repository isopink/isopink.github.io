# Publish: copy the vault's site folder into content/, commit, push.
# GitHub Actions then builds and deploys the site.
$ErrorActionPreference = 'Continue'

$vault = 'C:\Users\W11\Desktop\S.Lee'
$repo  = $PSScriptRoot

# Source folder = the vault folder whose name starts with "60 " (survives renames)
$src = Get-ChildItem -LiteralPath $vault -Directory | Where-Object { $_.Name -like '60 *' } | Select-Object -First 1
if (-not $src) { Write-Host 'ERROR: no "60 *" folder found in the vault.'; exit 1 }
if (-not (Get-ChildItem -LiteralPath $src.FullName -Filter *.md -Recurse | Select-Object -First 1)) {
    Write-Host 'ERROR: source folder has no .md files; refusing to wipe content/.'; exit 1
}

Set-Location -LiteralPath $repo

if (-not (Test-Path -LiteralPath (Join-Path $repo '.git'))) {
    git init -b main
    git remote add origin https://github.com/isopink/isopink.github.io.git
}

# Auto-translate new/updated Korean notes into "60 사이트/en/" (skips gracefully if GEMINI_API_KEY is unset)
if (Get-Command node -ErrorAction SilentlyContinue) {
    node (Join-Path $repo 'translate.mjs') $src.FullName
    if ($LASTEXITCODE -ne 0) { Write-Host 'WARNING: translate.mjs failed; continuing publish.' }
}

# Mirror the folder (files removed from the vault folder are removed from the site too)
robocopy $src.FullName (Join-Path $repo 'content') /MIR /XD .obsidian /XF *.bat /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { Write-Host "ERROR: robocopy failed ($LASTEXITCODE)"; exit 1 }

# Append an auto-generated post list (title + preview) to content/index.md
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host 'ERROR: node not found in PATH.'; exit 1 }
node (Join-Path $repo 'build-index.mjs') (Join-Path $repo 'content')
if ($LASTEXITCODE -ne 0) { Write-Host 'ERROR: build-index.mjs failed.'; exit 1 }

git add -A
git diff --cached --quiet
if ($LASTEXITCODE -eq 0) { Write-Host 'Nothing changed. Nothing to publish.'; exit 0 }

git commit -m ("publish: " + (Get-Date -Format 'yyyy-MM-dd HH:mm'))
if ($LASTEXITCODE -ne 0) { Write-Host 'ERROR: git commit failed.'; exit 1 }
git push -u origin main
if ($LASTEXITCODE -ne 0) { Write-Host 'ERROR: git push failed.'; exit 1 }
Write-Host 'Pushed. The site updates in 1-2 minutes: https://isopink.github.io'
