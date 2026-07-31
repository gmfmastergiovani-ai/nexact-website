[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$errors = [System.Collections.Generic.List[string]]::new()

$requiredFiles = @(
    'README.md',
    'CHANGELOG.md',
    'docs/architecture/overview.md',
    'docs/architecture/service-catalog.md',
    'docs/architecture/diagrams.md',
    'docs/architecture/admin-experience.md',
    'docs/architecture/ai-platform.md',
    'docs/architecture/distribution-center.md',
    'docs/api/standards.md',
    'docs/data/model.md',
    'docs/security/security-architecture.md',
    'docs/operations/infrastructure.md',
    'docs/operations/observability.md',
    'docs/operations/observability-platform.md',
    'docs/operations/deployment-guide.md',
    'docs/operations/development-guide.md',
    'docs/operations/runbooks.md',
    'docs/governance/technical-manual.md',
    'docs/governance/traceability.md',
    'docs/governance/nex-plat-05-06-validation.md',
    'docs/product/roadmap.md',
    'docs/product/pmc-backlog.md',
    'specs/openapi.yaml',
    'specs/platform.dbml',
    'specs/distribution-manifest.schema.json',
    'ops/otel-collector.example.yaml',
    'ops/alerts/platform.rules.yaml'
)

foreach ($relativePath in $requiredFiles) {
    if (-not (Test-Path -LiteralPath (Join-Path $repoRoot $relativePath) -PathType Leaf)) {
        $errors.Add("Required file missing: $relativePath")
    }
}

$markdownFiles = Get-ChildItem -LiteralPath $repoRoot -Recurse -File -Filter '*.md'
$linkPattern = [regex]'\[[^\]]+\]\((?!https?://|mailto:|#)(?<target>[^)#]+)(?:#[^)]+)?\)'

foreach ($file in $markdownFiles) {
    $content = Get-Content -LiteralPath $file.FullName -Raw -Encoding UTF8
    foreach ($match in $linkPattern.Matches($content)) {
        $target = [Uri]::UnescapeDataString($match.Groups['target'].Value.Trim('<', '>'))
        $resolved = Join-Path $file.DirectoryName ($target -replace '/', [IO.Path]::DirectorySeparatorChar)
        if (-not (Test-Path -LiteralPath $resolved)) {
            $relativeFile = [IO.Path]::GetRelativePath($repoRoot, $file.FullName)
            $errors.Add("Broken local link in ${relativeFile}: $target")
        }
    }
}

$roadmap = Get-Content -LiteralPath (Join-Path $repoRoot 'docs/product/roadmap.md') -Raw -Encoding UTF8
$backlog = Get-Content -LiteralPath (Join-Path $repoRoot 'docs/product/pmc-backlog.md') -Raw -Encoding UTF8
$expectedStatus = [ordered]@{
    'NEX-PLAT-01' = 'Conclu.do'
    'NEX-PLAT-02' = 'Planejado'
    'NEX-PLAT-03' = 'Planejado'
    'NEX-PLAT-04' = 'Planejado'
    'NEX-PLAT-05' = 'Preparado'
    'NEX-PLAT-06' = 'Preparado'
    'NEX-PLAT-07' = 'Planejado'
}

foreach ($item in $expectedStatus.GetEnumerator()) {
    $roadmapPattern = "(?m)^\|\s*$([regex]::Escape($item.Key))\s*\|[^\r\n]*\|\s*$($item.Value)\s*\|"
    $backlogPattern = "(?m)^##\s+$([regex]::Escape($item.Key))\s+.+?\s+$($item.Value)\s*$"
    if ($roadmap -notmatch $roadmapPattern) {
        $errors.Add("Roadmap status mismatch: $($item.Key) = $($item.Value)")
    }
    if ($backlog -notmatch $backlogPattern) {
        $errors.Add("PMC backlog status mismatch: $($item.Key) = $($item.Value)")
    }
}

$openApi = Get-Content -LiteralPath (Join-Path $repoRoot 'specs/openapi.yaml') -Raw -Encoding UTF8
foreach ($marker in @('openapi: 3.1.0', 'paths:', 'components:', 'securitySchemes:')) {
    if (-not $openApi.Contains($marker)) {
        $errors.Add("OpenAPI required marker missing: $marker")
    }
}

$dbml = Get-Content -LiteralPath (Join-Path $repoRoot 'specs/platform.dbml') -Raw -Encoding UTF8
$requiredTables = @(
    'users', 'profiles', 'devices', 'sessions', 'licenses', 'products', 'versions',
    'downloads', 'partners', 'campaigns', 'contents', 'recommendations', 'notifications',
    'feedbacks', 'audit_logs', 'statistics', 'configurations', 'future_modules',
    'artifacts', 'release_notes', 'compatibility_rules', 'monitoring_targets', 'alert_rules', 'alert_events'
)
foreach ($table in $requiredTables) {
    if ($dbml -notmatch "(?m)^Table\s+$([regex]::Escape($table))\s+\{") {
        $errors.Add("DBML required table missing: $table")
    }
}

$requiredPaths = @(
    '/distribution/releases:',
    '/distribution/channels:',
    '/distribution/releases/{release_id}/notes:',
    '/distribution/releases/{release_id}/compatibility:',
    '/distribution/artifacts/{artifact_id}/download:',
    '/admin/distribution/releases:',
    '/admin/distribution/releases/{release_id}/artifact-uploads:',
    '/admin/distribution/downloads:',
    '/observability/health:',
    '/observability/logs:',
    '/observability/metrics:',
    '/observability/traces/{trace_id}:',
    '/observability/alerts:'
)
foreach ($apiPath in $requiredPaths) {
    if (-not $openApi.Contains($apiPath)) {
        $errors.Add("OpenAPI required path missing: $apiPath")
    }
}

$operationIds = [regex]::Matches($openApi, '(?m)^\s+operationId:\s+(?<id>\S+)\s*$') | ForEach-Object { $_.Groups['id'].Value }
$duplicateOperationIds = $operationIds | Group-Object | Where-Object { $_.Count -gt 1 }
foreach ($duplicate in $duplicateOperationIds) {
    $errors.Add("OpenAPI duplicate operationId: $($duplicate.Name)")
}

$schemaNames = [regex]::Matches($openApi, '(?m)^    (?<name>[A-Za-z][A-Za-z0-9]+):\s*$') | ForEach-Object { $_.Groups['name'].Value }
$schemaRefs = [regex]::Matches($openApi, "#/components/schemas/(?<name>[A-Za-z][A-Za-z0-9]+)") | ForEach-Object { $_.Groups['name'].Value } | Sort-Object -Unique
foreach ($schemaRef in $schemaRefs) {
    if ($schemaNames -notcontains $schemaRef) {
        $errors.Add("OpenAPI unresolved schema reference: $schemaRef")
    }
}

try {
    $manifestSchema = Get-Content -LiteralPath (Join-Path $repoRoot 'specs/distribution-manifest.schema.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($manifestSchema.title -ne 'NEXACT Distribution Manifest v1') {
        $errors.Add('Distribution manifest title/version mismatch')
    }
}
catch {
    $errors.Add("Distribution manifest is not valid JSON: $($_.Exception.Message)")
}

if ($errors.Count -gt 0) {
    Write-Host "Architecture invalid ($($errors.Count) error(s)):" -ForegroundColor Red
    $errors | ForEach-Object { Write-Host " - $_" -ForegroundColor Red }
    exit 1
}

Write-Host "Architecture valid: $($requiredFiles.Count) artifacts, $($markdownFiles.Count) documents, and $($requiredTables.Count) tables checked." -ForegroundColor Green
