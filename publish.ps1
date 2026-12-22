# Publish: only notes in Who/Done, Work/Done, Writing/Done go public.
# Exceptions: Now.md and the section intros (<Section>/<Section>.md).
# Media is copied only when a published note embeds it. Everything else stays private.
# Usage: publish.ps1            check, copy, commit, push (GitHub Actions deploys)
#        publish.ps1 -DryRun    build into a temp folder and list what would go public
param([switch]$DryRun)
$ErrorActionPreference = 'Continue'

$vault    = 'C:\Users\W11\Desktop\S.Lee'
$repo     = $PSScriptRoot
$sections = @('Who', 'Work', 'Writing')

# Source folder = the vault folder whose name starts with "60 " (survives renames)
$srcDir = Get-ChildItem -LiteralPath $vault -Directory | Where-Object { $_.Name -like '60 *' } | Select-Object -First 1
if (-not $srcDir) { Write-Host 'ERROR: no "60 *" folder found in the vault.'; exit 1 }
$src   = $srcDir.FullName
$enSrc = Join-Path $src 'en'
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host 'ERROR: node not found in PATH.'; exit 1 }

function Get-NoteBody([string]$path) {
    $raw = [System.IO.File]::ReadAllText($path)
    return ($raw -replace '(?s)\A---[ \t]*\r?\n.*?\r?\n---[ \t]*(\r?\n|\z)', '').Trim()
}

# 1. Collect what goes public: Ko = source note, En = its translation (or $null), Dest = path under content/
$notes = New-Object System.Collections.Generic.List[object]
function Add-Note([string]$ko, [string[]]$enCandidates, [string]$dest, [bool]$isIntro) {
    if (-not (Test-Path -LiteralPath $ko)) { return }
    $en = $enCandidates | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
    $notes.Add([pscustomobject]@{ Ko = $ko; En = $en; Dest = $dest; IsIntro = $isIntro })
}

Add-Note (Join-Path $src 'Now.md') @((Join-Path $enSrc 'Now.md')) 'Now.md' $true
$doneCount = 0
foreach ($sec in $sections) {
    $enSec = Join-Path $enSrc $sec
    Add-Note (Join-Path $src "$sec\$sec.md") @((Join-Path $enSec "$sec.md")) "$sec\$sec.md" $true

    $done = Join-Path $src "$sec\Done"
    if (-not (Test-Path -LiteralPath $done)) { continue }
    foreach ($f in (Get-ChildItem -LiteralPath $done -Filter *.md -File)) {
        if ($f.Name -ieq "$sec.md") { continue }
        Add-Note $f.FullName @((Join-Path $enSec "Done\$($f.Name)"), (Join-Path $enSec $f.Name)) "$sec\$($f.Name)" $false
        $doneCount++
    }
    # Project folders: Work/Done/Echo/*.md -> content/Work/Echo/*.md (skipped while they hold no articles)
    foreach ($sub in (Get-ChildItem -LiteralPath $done -Directory)) {
        $files = @(Get-ChildItem -LiteralPath $sub.FullName -Filter *.md -File)
        if (@($files | Where-Object { $_.Name -ine "$($sub.Name).md" }).Count -eq 0) { continue }
        foreach ($f in $files) {
            $rel = "$($sub.Name)\$($f.Name)"
            $isIntro = $f.Name -ieq "$($sub.Name).md"
            Add-Note $f.FullName @((Join-Path $enSec "Done\$rel"), (Join-Path $enSec $rel), (Join-Path $enSec $f.Name)) "$sec\$rel" $isIntro
            $doneCount++
        }
    }
}
if ($doneCount -eq 0) { Write-Host 'ERROR: no notes found in Done folders; refusing to wipe content/.'; exit 1 }

# 2. Every public note needs an English version (blank intros are exempt; TBD does not count once the original has a body)
$missing = @($notes | Where-Object {
    $koBody = Get-NoteBody $_.Ko
    if ($_.IsIntro -and -not $koBody) { return $false }
    if (-not $_.En) { return $true }
    $enBody = Get-NoteBody $_.En
    return ($koBody -and $koBody -ne 'TBD' -and (-not $enBody -or $enBody -eq 'TBD'))
})
if ($missing.Count -gt 0) {
    Write-Host '영어판이 없는 글:'
    foreach ($n in $missing) { Write-Host "  - $($n.Dest)" }
    if (-not $DryRun) { Write-Host '배포를 멈췄습니다. 사이트는 바뀌지 않았습니다.'; exit 1 }
}

# 3. Rebuild content/ from scratch (in a temp folder for -DryRun)
$ErrorActionPreference = 'Stop'
$outRoot = $repo
if ($DryRun) {
    $outRoot = Join-Path ([System.IO.Path]::GetTempPath()) ("publish-dryrun-" + [guid]::NewGuid().ToString('N'))
    New-Item -ItemType Directory -Path $outRoot -Force | Out-Null
    foreach ($name in @('post-dates.json', 'quartz.config.yaml')) {
        $p = Join-Path $repo $name
        if (Test-Path -LiteralPath $p) { Copy-Item -LiteralPath $p -Destination $outRoot }
    }
}
$contentDir = Join-Path $outRoot 'content'
if (Test-Path -LiteralPath $contentDir) { Get-ChildItem -LiteralPath $contentDir -Force | Remove-Item -Recurse -Force }
$imgDir = Join-Path $contentDir 'Image'
New-Item -ItemType Directory -Path $imgDir -Force | Out-Null
foreach ($sec in $sections) {
    New-Item -ItemType Directory -Path (Join-Path $contentDir $sec), (Join-Path $contentDir "en\$sec") -Force | Out-Null
}
function Copy-Note([string]$from, [string]$to) {
    New-Item -ItemType Directory -Path (Split-Path -Parent $to) -Force | Out-Null
    Copy-Item -LiteralPath $from -Destination $to -Force
}
foreach ($n in $notes) {
    Copy-Note $n.Ko (Join-Path $contentDir $n.Dest)
    if ($n.En) { Copy-Note $n.En (Join-Path $contentDir "en\$($n.Dest)") }
}

# 4. Copy only the media that published notes embed, plus the -dark pair (60 .../Image first, then the whole vault)
$mediaExts = '\.(png|jpe?g|gif|webp|svg|avif|mp4|webm|mov|mp3|m4a|wav|pdf)$'
$referenced = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
foreach ($md in (Get-ChildItem -LiteralPath $contentDir -Filter *.md -Recurse -File)) {
    $raw = [System.IO.File]::ReadAllText($md.FullName)
    $targets = @([regex]::Matches($raw, '!\[\[([^\]|#]+)') | ForEach-Object { $_.Groups[1].Value })
    $targets += @([regex]::Matches($raw, '!\[[^\]]*\]\((?!https?:)<?([^)>]+)>?\)') | ForEach-Object { [uri]::UnescapeDataString($_.Groups[1].Value) })
    foreach ($t in $targets) {
        $fname = ($t.Trim() -split '[\\/]')[-1]
        if ($fname -match $mediaExts) { [void]$referenced.Add($fname) }
    }
}
$srcImg = Join-Path $src 'Image'
foreach ($fname in $referenced) {
    $dark = [System.IO.Path]::GetFileNameWithoutExtension($fname) + '-dark' + [System.IO.Path]::GetExtension($fname)
    foreach ($cand in @($fname, $dark)) {
        $found = $null
        foreach ($place in @($srcImg, $vault)) {
            if (-not (Test-Path -LiteralPath $place)) { continue }
            $found = Get-ChildItem -LiteralPath $place -Filter $cand -Recurse -File -ErrorAction SilentlyContinue | Select-Object -First 1
            if ($found) { break }
        }
        if ($found) { Copy-Item -LiteralPath $found.FullName -Destination (Join-Path $imgDir $cand) -Force }
        elseif ($cand -eq $fname) { Write-Host "WARNING: media not found: $fname" }
    }
}

# 5. Generate section indexes, language toggles, and post-dates.json
$ErrorActionPreference = 'Continue'
node (Join-Path $repo 'build-index.mjs') $contentDir
if ($LASTEXITCODE -ne 0) { Write-Host 'ERROR: build-index.mjs failed.'; exit 1 }

if ($DryRun) {
    Write-Host "DRY RUN: nothing was published. Output: $contentDir"
    Get-ChildItem -LiteralPath $contentDir -Recurse -File | ForEach-Object { $_.FullName.Substring($contentDir.Length + 1) }
    exit 0
}

# 6. Commit and push
Set-Location -LiteralPath $repo
git add -A
git diff --cached --quiet
if ($LASTEXITCODE -eq 0) { Write-Host 'Nothing changed. Nothing to publish.'; exit 0 }

git commit -m ("publish: " + (Get-Date -Format 'yyyy-MM-dd HH:mm'))
if ($LASTEXITCODE -ne 0) { Write-Host 'ERROR: git commit failed.'; exit 1 }
git push -u origin main
if ($LASTEXITCODE -ne 0) { Write-Host 'ERROR: git push failed.'; exit 1 }
Write-Host 'Pushed. The site updates in 1-2 minutes: https://isopink.github.io'
