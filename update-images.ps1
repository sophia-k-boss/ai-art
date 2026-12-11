param([switch]$Watch)

$root = $PSScriptRoot
$output = Join-Path $root 'images.js'
$pattern = '\.(png|jpe?g|gif|webp|avif)$'
$last = $null

function Get-ImageList {
    $folders = @(Get-ChildItem -Path $root -Directory |
        Where-Object { $_.Name -notmatch '^\.' } |
        Sort-Object Name |
        ForEach-Object {
            $images = @(Get-ChildItem -LiteralPath $_.FullName -File |
                Where-Object { $_.Name -match $pattern } |
                Sort-Object Name |
                ForEach-Object { $_.Name })

            if ($images.Count -gt 0) {
                [ordered]@{ name = $_.Name; images = $images }
            }
        })

    $resume = 'null'
    $resumePath = Join-Path $root 'Menu\Resume\resume.json'

    if (Test-Path -LiteralPath $resumePath) {
        try {
            $raw = (Get-Content -LiteralPath $resumePath -Raw -Encoding UTF8).Trim()
            $null = $raw | ConvertFrom-Json -ErrorAction Stop
            $resume = $raw
        } catch {
        }
    }

    'window.galleryFolders = ' + (ConvertTo-Json -InputObject $folders -Depth 3 -Compress) + ";`n" +
    'window.resumeData = ' + $resume + ";`n"
}

do {
    $content = Get-ImageList

    if ($content -ne $last) {
        [System.IO.File]::WriteAllText($output, $content)
        $last = $content
        Write-Host "$(Get-Date -Format 'HH:mm:ss') images.js updated"
    }

    if ($Watch) {
        Start-Sleep -Seconds 1
    }
} while ($Watch)
