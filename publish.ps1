# Publish: only notes in Who, Work, Writing with the property 'publish: true' go public.
# Exceptions: Now.md, the section intros (<Section>/<Section>.md), and the intro of a project with public notes.
# Media is copied only when a published note embeds it. Everything else stays private.
# Usage: publish.ps1            check, copy, commit, push (GitHub Actions deploys)
#        publish.ps1 -DryRun    build into a temp folder and list what would go public
param([switch]$DryRun)
$ErrorActionPreference = 'Continue'

$vault = $env:VAULT_PATH
if (-not $vault) {
    $gdriveKo = "G:\$([char]0xB0B4) $([char]0xB4DC)$([char]0xB77C)$([char]0xC774)$([char]0xBE0C)\S.lee"
    $gdriveOtherKo = "G:\$([char]0xB2E4)$([char]0xB978) $([char]0xCEF4)$([char]0xD4E8)$([char]0xD130)\$([char]0xB0B4) $([char]0xB178)$([char]0xD2B8)$([char]0xBD81)\S.Lee"
    $candidates = @('C:\Users\W11\Desktop\S.Lee', $gdriveKo, $gdriveOtherKo, 'G:\My Drive\S.lee', (Join-Path $HOME 'Desktop\S.Lee'))
    $vault = $candidates | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
}
if (-not $vault) { Write-Host 'ERROR: vault folder not found. Set VAULT_PATH.'; exit 1 }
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

function Test-Public([string]$path) {
    $fm = [regex]::Match([System.IO.File]::ReadAllText($path), '(?s)\A---[ \t]*\r?\n(.*?)\r?\n---')
    return ($fm.Success -and $fm.Groups[1].Value -match '(?mi)^publish[ \t]*:[ \t]*["'']?true["'']?[ \t]*\r?$')
}

# 1. Collect what goes public: Ko = source note, En = its translation (or $null), Dest = path under content/
$notes = New-Object System.Collections.Generic.List[object]
function Add-Note([string]$dest, [bool]$isIntro) {
    $ko = Join-Path $src $dest
    $en = Join-Path $enSrc $dest
    if (-not (Test-Path -LiteralPath $ko)) { return }
    if (-not (Test-Path -LiteralPath $en)) { $en = $null }
    $notes.Add([pscustomobject]@{ Ko = $ko; En = $en; Dest = $dest; IsIntro = $isIntro })
}

Add-Note 'Now.md' $true
$publicCount = 0
foreach ($sec in $sections) {
    Add-Note "$sec\$sec.md" $true
    $secDir = Join-Path $src $sec
    if (-not (Test-Path -LiteralPath $secDir)) { continue }
    foreach ($f in (Get-ChildItem -LiteralPath $secDir -Filter *.md -File)) {
        if ($f.Name -ieq "$sec.md" -or -not (Test-Public $f.FullName)) { continue }
        Add-Note "$sec\$($f.Name)" $false
        $publicCount++
    }
    # Project folders (Work/Echo/*.md): listed once at least one of their notes is public
    foreach ($sub in (Get-ChildItem -LiteralPath $secDir -Directory)) {
        $public = @(Get-ChildItem -LiteralPath $sub.FullName -Filter *.md -File |
            Where-Object { $_.Name -ine "$($sub.Name).md" -and (Test-Public $_.FullName) })
        if ($public.Count -eq 0) { continue }
        Add-Note "$sec\$($sub.Name)\$($sub.Name).md" $true
        foreach ($f in $public) { Add-Note "$sec\$($sub.Name)\$($f.Name)" $false }
        $publicCount += $public.Count
    }
}
if ($publicCount -eq 0) { Write-Host 'ERROR: no note has publish: true; refusing to wipe content/.'; exit 1 }

# Fix spelling in new or changed public notes, then translate them into en/ (style rules: AGENTS.md). -DryRun never calls the API.
if (-not $DryRun) {
    [Console]::OutputEncoding = [System.Text.Encoding]::UTF8
    node (Join-Path $repo 'translate.mjs') $src @($notes | ForEach-Object { $_.Dest })
    if ($LASTEXITCODE -ne 0) { Write-Host '맞춤법 검사나 번역에 실패해서 배포를 멈췄습니다. 사이트는 바뀌지 않았습니다.'; exit 1 }
    foreach ($n in $notes) {
        $en = Join-Path $enSrc $n.Dest
        if (Test-Path -LiteralPath $en) { $n.En = $en }
    }
}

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
    # publish is a private switch: drop it from the public copy, and keep the modified time (used for ordering)
    $raw = [System.IO.File]::ReadAllText($from)
    $fm = [regex]::Match($raw, '(?s)\A---[ \t]*\r?\n.*?\r?\n---[ \t]*(\r?\n|\z)')
    if ($fm.Success) {
        $clean = $fm.Value -replace '(?mi)^publish[ \t]*:.*\n', ''
        if ($clean -match '\A---\s*---\s*\z') { $clean = '' }
        $raw = $clean + $raw.Substring($fm.Length)
    }
    [System.IO.File]::WriteAllText($to, $raw)
    (Get-Item -LiteralPath $to).LastWriteTime = (Get-Item -LiteralPath $from).LastWriteTime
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
    $targets += @([regex]::Matches($raw, '(?mi)^cover[ \t]*:[ \t]*["'']?([^"''\r\n]+)["'']?') | ForEach-Object { $_.Groups[1].Value })
    foreach ($t in $targets) {
        $fname = ($t.Trim() -split '[\\/]')[-1]
        if ($fname -match $mediaExts) { [void]$referenced.Add($fname) }
    }
}
# Scan each place once; the first file with a name wins
$mediaIndex = @{}
foreach ($place in @((Join-Path $src 'Image'), $vault)) {
    if (-not (Test-Path -LiteralPath $place)) { continue }
    foreach ($file in (Get-ChildItem -LiteralPath $place -Recurse -File -ErrorAction SilentlyContinue)) {
        if ($file.Name -match $mediaExts -and -not $mediaIndex.ContainsKey($file.Name)) { $mediaIndex[$file.Name] = $file.FullName }
    }
}
foreach ($fname in $referenced) {
    $dark = [System.IO.Path]::GetFileNameWithoutExtension($fname) + '-dark' + [System.IO.Path]::GetExtension($fname)
    foreach ($cand in @($fname, $dark)) {
        $found = $mediaIndex[$cand]
        if ($found) { Copy-Item -LiteralPath $found -Destination (Join-Path $imgDir $cand) -Force }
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
