param([switch]$Pages)

$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $repo 'dist'
$stage = Join-Path $repo ($Pages ? 'pages-dist' : 'portabil')
$entry = $Pages ? 'index.html' : 'StudyLab.html'
$archive = Join-Path $repo 'StudyLab-portabil.zip'
New-Item -ItemType Directory -Path $stage -Force | Out-Null

$index = Get-Content -Raw -Encoding utf8 -LiteralPath (Join-Path $dist 'index.html')
$scriptTag = [regex]::Match($index, '<script\b[^>]*\bsrc="/assets/([a-zA-Z0-9._-]+\.js)"[^>]*></script>')
$styleTag = [regex]::Match($index, '<link\b[^>]*\bhref="/assets/([a-zA-Z0-9._-]+\.css)"[^>]*>')
if (-not ($scriptTag.Success -and $styleTag.Success)) {
    throw 'Build-ul Vite trebuie să conțină câte un fișier JavaScript și CSS.'
}
$assets = Join-Path $dist 'assets'
$css = Get-Content -Raw -Encoding utf8 -LiteralPath (Join-Path $assets $styleTag.Groups[1].Value)
$js = Get-Content -Raw -Encoding utf8 -LiteralPath (Join-Path $assets $scriptTag.Groups[1].Value)

$documents = [ordered]@{
    EXAM_MASTER = 'Ghid de examen'
    PLAN = 'Plan intensiv'
    EXAM_PRIORITIES = 'Priorități'
    CURRICULUM = 'Harta materiei'
    SOURCE_INDEX = 'Inventarul surselor'
    NOTE_INDEX = 'Inventarul notițelor'
}

$js = $js.Replace('/EXAM_MASTER.md', './EXAM_MASTER.html').Replace('/SOURCE_INDEX.md', './SOURCE_INDEX.html')
$js = [regex]::Replace($js, '(?i)</script', '<\/script')
$app = $index.Replace($scriptTag.Value, ('<script type="module">' + $js + '</script>'))
$app = $app.Replace($styleTag.Value, ('<style>' + $css + '</style>'))
$appPath = Join-Path $stage $entry
Set-Content -LiteralPath $appPath -Value $app -Encoding utf8NoBOM

$navigation = '<a href="' + $entry + '">Deschide StudyLab</a>'
foreach ($key in $documents.Keys) {
    $navigation += '<a href="' + $key + '.html">' + $documents[$key] + '</a>'
}
$docStyles = @'
:root { color-scheme: dark; font: 16px/1.6 system-ui, sans-serif; background: #10131d; color: #eef2fa; }
body { max-width: 73rem; margin: auto; padding: 1.5rem; }
nav { display: flex; flex-wrap: wrap; gap: .45rem 1rem; border-bottom: 1px solid #354057; padding-bottom: 1rem; }
a { color: #8af0d2; text-underline-offset: .15em; }
h1, h2, h3 { line-height: 1.2; }
h1 { margin-top: 1.65rem; }
h2 { border-bottom: 1px solid #354057; padding-bottom: .35rem; margin-top: 1.9rem; }
table { border-collapse: collapse; display: block; overflow: auto; }
td, th { text-align: left; vertical-align: top; border: 1px solid #354057; padding: .5rem; }
code, pre { background: #1b2537; padding: .1em .3em; border-radius: .2em; }
pre { overflow: auto; padding: 1rem; }
pre code { padding: 0; }
@media print {
  @page { margin: 14mm; }
  :root { color-scheme: light; background: white; color: black; }
  body { padding: 0; }
  nav { display: none; }
  a { color: #123a30; }
  pre, code { background: #eee; }
}
'@

$contents = @($appPath)
foreach ($key in $documents.Keys) {
    $markdown = Get-Content -Raw -Encoding utf8 -LiteralPath (Join-Path $repo "$key.md")
    $markdown = $markdown -replace '(?im)^Sursa este `[^\r\n]+`\.', 'Materialele provin din directorul de curs `tota-tirian`.'
    foreach ($target in $documents.Keys) {
        $markdown = $markdown -replace ('\(' + [regex]::Escape($target) + '\.md(?:#[^)]*)?\)'), "($target.html)"
    }
    $html = (ConvertFrom-Markdown -InputObject $markdown).Html
    $title = $documents[$key]
    $page = @"
<!doctype html>
<html lang="ro">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>$title · StudyLab</title>
<style>$docStyles</style>
</head>
<body>
<nav aria-label="Documente StudyLab">$navigation</nav>
<main>$html</main>
</body>
</html>
"@
    $output = Join-Path $stage "$key.html"
    Set-Content -LiteralPath $output -Value $page -Encoding utf8NoBOM
    $contents += $output
}

if (-not $Pages) {
    $instructions = Join-Path $stage 'CITESTE-MA.txt'
    @'
StudyLab · Automatizări industriale

1. Dezarhivează toate fișierele în același folder.
2. Deschide StudyLab.html în Chrome sau Edge. Aplicația rulează direct în browser, fără instalare și fără internet.
3. Apasă „Începe pregătirea intensivă” pentru diagnostic sau alege „Începe de la zero”.

Ghidul de examen este EXAM_MASTER.html. Planul de studiu este PLAN.html.
Progresul pornește de la zero și se salvează în profilul browserului tău. Deschide aplicația din același folder pentru a-l regăsi.
'@ | Set-Content -LiteralPath $instructions -Encoding utf8NoBOM
    $contents += $instructions
}

$licensePath = Join-Path $stage 'LICENTE.txt'
$licenseNotes = foreach ($dependency in @('react', 'react-dom', 'scheduler', 'katex', 'vite')) {
    $folder = Join-Path (Join-Path $repo 'node_modules') $dependency
    $license = Get-ChildItem -LiteralPath $folder -File -Filter 'LICENSE*' | Select-Object -First 1
    if ($license) {
        "=== $dependency ==="
        Get-Content -Raw -Encoding utf8 -LiteralPath $license.FullName
    }
}
Set-Content -LiteralPath $licensePath -Value ($licenseNotes -join "`r`n`r`n") -Encoding utf8NoBOM
$contents += $licensePath

if ($Pages) {
    Get-Item -LiteralPath $appPath | Select-Object FullName, Length
} else {
    Compress-Archive -LiteralPath $contents -DestinationPath $archive -CompressionLevel Optimal -Force
    Get-Item -LiteralPath $archive | Select-Object FullName, Length
}
