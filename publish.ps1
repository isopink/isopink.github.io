# Publish: copy published notes (Who/Who.md + Who/Done + Work/Done + Writing/Done) into content/, commit, push.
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

# English notes in "60 사이트/en/" are maintained directly by the agent (OpenAI translate.mjs disabled).
$contentDir = Join-Path $repo 'content'

# 1. Mirror Image and root files (exclude Who/Work/Writing so drafts never enter the public repo)
$excludeDirs = @(
    '.obsidian',
    '_private',
    (Join-Path $src.FullName 'Who'),
    (Join-Path $src.FullName 'Writing'),
    (Join-Path $src.FullName 'Work'),
    (Join-Path $src.FullName 'en\Who'),
    (Join-Path $src.FullName 'en\Writing'),
    (Join-Path $src.FullName 'en\Work')
)
robocopy $src.FullName $contentDir /MIR /XD $excludeDirs /XF *.bat AGENTS.md 확장계획.md /NFL /NDL /NJH /NJS /NP | Out-Null
if ($LASTEXITCODE -ge 8) { Write-Host "ERROR: robocopy failed ($LASTEXITCODE)"; exit 1 }

# 2. Publish Who/Work/Writing Done notes (flattened to content/<Section>/) + <Section>.md intro toggle
foreach ($sec in @('Who', 'Work', 'Writing')) {
    $koDest = Join-Path $contentDir $sec
    $enDest = Join-Path (Join-Path $contentDir 'en') $sec
    if (Test-Path -LiteralPath $koDest) { Remove-Item -LiteralPath $koDest -Recurse -Force }
    if (Test-Path -LiteralPath $enDest) { Remove-Item -LiteralPath $enDest -Recurse -Force }
    New-Item -ItemType Directory -Path $koDest, $enDest -Force | Out-Null

    $introName = "$sec.md"
    $koIntro = Join-Path (Join-Path $src.FullName $sec) $introName
    $enIntro = Join-Path (Join-Path (Join-Path $src.FullName 'en') $sec) $introName
    if (Test-Path -LiteralPath $koIntro) { Copy-Item -LiteralPath $koIntro -Destination (Join-Path $koDest $introName) -Force }
    if (Test-Path -LiteralPath $enIntro) { Copy-Item -LiteralPath $enIntro -Destination (Join-Path $enDest $introName) -Force }

    $doneDir = Join-Path (Join-Path $src.FullName $sec) 'Done'
    if (Test-Path -LiteralPath $doneDir) {
        $enSecDir = Join-Path (Join-Path $src.FullName 'en') $sec
        $enDoneDir = Join-Path $enSecDir 'Done'
        foreach ($f in (Get-ChildItem -LiteralPath $doneDir -Filter *.md -File)) {
            if ($f.Name -ieq $introName) { continue }
            Copy-Item -LiteralPath $f.FullName -Destination (Join-Path $koDest $f.Name) -Force
            $enCand1 = Join-Path $enDoneDir $f.Name
            $enCand2 = Join-Path $enSecDir $f.Name
            if (Test-Path -LiteralPath $enCand1) {
                Copy-Item -LiteralPath $enCand1 -Destination (Join-Path $enDest $f.Name) -Force
            } elseif (Test-Path -LiteralPath $enCand2) {
                Copy-Item -LiteralPath $enCand2 -Destination (Join-Path $enDest $f.Name) -Force
            }
        }
        # Project/topic subfolders inside Done/ (e.g., Work/Done/Echo/*.md -> content/Work/Echo/*.md)
        # Skip empty folders that have no articles yet (only <SubName>.md or no .md files)
        foreach ($sub in (Get-ChildItem -LiteralPath $doneDir -Directory)) {
            $subFiles = @(Get-ChildItem -LiteralPath $sub.FullName -Filter *.md -File)
            $subArticles = @($subFiles | Where-Object { $_.Name -ine "$($sub.Name).md" })
            if ($subArticles.Count -eq 0) { continue }
            $koSubDest = Join-Path $koDest $sub.Name
            $enSubDest = Join-Path $enDest $sub.Name
            New-Item -ItemType Directory -Path $koSubDest, $enSubDest -Force | Out-Null
            foreach ($f in $subFiles) {
                Copy-Item -LiteralPath $f.FullName -Destination (Join-Path $koSubDest $f.Name) -Force
                $enCands = @(
                    (Join-Path (Join-Path $enDoneDir $sub.Name) $f.Name),
                    (Join-Path (Join-Path $enSecDir $sub.Name) $f.Name),
                    (Join-Path $enSecDir $f.Name)
                )
                foreach ($cand in $enCands) {
                    if (Test-Path -LiteralPath $cand) {
                        Copy-Item -LiteralPath $cand -Destination (Join-Path $enSubDest $f.Name) -Force
                        break
                    }
                }
            }
        }
    }
}

# 3. Auto-collect embedded images referenced by published notes from anywhere in the vault
$contentImgDir = Join-Path $contentDir 'Image'
if (-not (Test-Path -LiteralPath $contentImgDir)) { New-Item -ItemType Directory -Path $contentImgDir -Force | Out-Null }
$mediaExts = '\.(png|jpe?g|gif|webp|svg|avif|mp4|webm|mov)$'
$referenced = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
foreach ($md in (Get-ChildItem -LiteralPath $contentDir -Filter *.md -Recurse -File)) {
    $raw = Get-Content -LiteralPath $md.FullName -Raw -Encoding UTF8
    if (-not $raw) { continue }
    foreach ($m in [regex]::Matches($raw, '!\[\[([^\]|#]+?)(?:[|#][^\]]*)?\]\]')) {
        $fname = [System.IO.Path]::GetFileName($m.Groups[1].Value.Trim())
        if ($fname -match $mediaExts) { [void]$referenced.Add($fname) }
    }
}
foreach ($fname in $referenced) {
    $baseName = [System.IO.Path]::GetFileNameWithoutExtension($fname)
    $ext = [System.IO.Path]::GetExtension($fname)
    $candidates = @($fname, "$baseName-dark$ext")
    foreach ($cand in $candidates) {
        $dest = Join-Path $contentImgDir $cand
        if (-not (Test-Path -LiteralPath $dest)) {
            $found = Get-ChildItem -LiteralPath $vault -Filter $cand -Recurse -File -ErrorAction SilentlyContinue | Select-Object -First 1
            if ($found) {
                Copy-Item -LiteralPath $found.FullName -Destination $dest -Force
                Write-Host "Collected media: $cand"
            }
        }
    }
}

# 4. Generate section indexes, language toggles, and post-dates.json
if (-not (Get-Command node -ErrorAction SilentlyContinue)) { Write-Host 'ERROR: node not found in PATH.'; exit 1 }
node (Join-Path $repo 'build-index.mjs') $contentDir
if ($LASTEXITCODE -ne 0) { Write-Host 'ERROR: build-index.mjs failed.'; exit 1 }

git add -A
git diff --cached --quiet
if ($LASTEXITCODE -eq 0) { Write-Host 'Nothing changed. Nothing to publish.'; exit 0 }

git commit -m ("publish: " + (Get-Date -Format 'yyyy-MM-dd HH:mm'))
if ($LASTEXITCODE -ne 0) { Write-Host 'ERROR: git commit failed.'; exit 1 }
git push -u origin main
if ($LASTEXITCODE -ne 0) { Write-Host 'ERROR: git push failed.'; exit 1 }
Write-Host 'Pushed. The site updates in 1-2 minutes: https://isopink.github.io'
