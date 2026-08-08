[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$errors = [System.Collections.Generic.List[string]]::new()

$excludedDirectoryPattern = '[\\/](?:\.git|node_modules|dist|coverage|\.pnpm-store)[\\/]'
$files = Get-ChildItem -LiteralPath $repoRoot -Recurse -File | Where-Object {
    $_.FullName -notmatch $excludedDirectoryPattern
}

$forbiddenNames = @('.env', '.env.production', '.env.staging')
$forbiddenExtensions = @('.pem', '.key', '.pfx', '.p12')
$trackedPaths = [System.Collections.Generic.HashSet[string]]::new([System.StringComparer]::OrdinalIgnoreCase)
git -C $repoRoot ls-files | ForEach-Object { [void]$trackedPaths.Add(($_ -replace '/', '\')) }
foreach ($file in $files) {
    $relative = $file.FullName.Substring($repoRoot.Length).TrimStart('\')
    if ($trackedPaths.Contains($relative) -and ($forbiddenNames -contains $file.Name -or $forbiddenExtensions -contains $file.Extension.ToLowerInvariant())) {
        $errors.Add("Potential secret file tracked in workspace: $relative")
    }
}

$patterns = [ordered]@{
    'private key material' = '-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----'
    'AWS access key' = '\bAKIA[0-9A-Z]{16}\b'
    'GitHub token' = '\bgh[pousr]_[A-Za-z0-9]{20,}\b'
    'Slack token' = '\bxox[baprs]-[A-Za-z0-9-]{20,}\b'
    'credential in URL' = 'https?://[^/\s:@]+:[^@\s]+@'
}

foreach ($file in $files) {
    if ($file.Length -gt 2MB) { continue }
    $content = Get-Content -LiteralPath $file.FullName -Raw -Encoding UTF8 -ErrorAction SilentlyContinue
    if ($null -eq $content) { continue }
    foreach ($entry in $patterns.GetEnumerator()) {
        if ($content -match $entry.Value) {
            $relative = $file.FullName.Substring($repoRoot.Length).TrimStart('\')
            $errors.Add("Potential $($entry.Key) in: $relative")
        }
    }
}

$collector = Get-Content -LiteralPath (Join-Path $repoRoot 'ops/otel-collector.example.yaml') -Raw -Encoding UTF8
if ($collector -notmatch '\$\{env:OTEL_EXPORTER_OTLP_ENDPOINT\}') {
    $errors.Add('OTel collector endpoint must come from the environment')
}

if ($errors.Count -gt 0) {
    Write-Host "Security validation failed ($($errors.Count) issue(s)):" -ForegroundColor Red
    $errors | ForEach-Object { Write-Host " - $_" -ForegroundColor Red }
    exit 1
}

Write-Host "Security validation passed: $($files.Count) files scanned; no high-confidence secret material found." -ForegroundColor Green
