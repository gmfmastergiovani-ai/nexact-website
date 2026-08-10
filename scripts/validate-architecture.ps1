[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$errors = [System.Collections.Generic.List[string]]::new()

$requiredFiles = @(
    '.gitattributes',
    '.gitignore',
    'README.md',
    'CHANGELOG.md',
    'redocly.yaml',
    'docs/architecture/overview.md',
    'docs/architecture/service-catalog.md',
    'docs/architecture/diagrams.md',
    'docs/architecture/admin-experience.md',
    'docs/architecture/ai-platform.md',
    'docs/architecture/distribution-center.md',
    'docs/architecture/update-center.md',
    'docs/architecture/adrs/ADR-007-update-distribution-ownership.md',
    'docs/architecture/adrs/ADR-008-runtime-stack.md',
    'docs/architecture/adrs/ADR-009-tenancy-baseline.md',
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
    'docs/governance/external-dependencies.md',
    'docs/governance/hardening-report.md',
    'docs/governance/nex-plat-02-corrections.md',
    'docs/product/roadmap.md',
    'docs/product/pmc-backlog.md',
    'specs/openapi.yaml',
    'specs/platform.dbml',
    'specs/distribution-manifest.schema.json',
    'specs/update-check-response.schema.json',
    'scripts/validate-security.ps1',
    'package.json',
    'Dockerfile',
    'compose.yaml',
    'db/migrations/0001_initial.sql',
    'db/migrations/0002_login_attempts.sql',
    'db/migrations/0003_idempotency.sql',
    'db/migrations/0004_feedback_client_version.sql',
    'ops/otel-collector.example.yaml',
    'ops/alerts/platform.rules.yaml'
)

foreach ($relativePath in $requiredFiles) {
    if (-not (Test-Path -LiteralPath (Join-Path $repoRoot $relativePath) -PathType Leaf)) {
        $errors.Add("Required file missing: $relativePath")
    }
}

$excludedDirectoryPattern = '[\\/](?:\.git|node_modules|dist|coverage|\.pnpm-store)[\\/]'
$markdownFiles = Get-ChildItem -LiteralPath $repoRoot -Recurse -File -Filter '*.md' | Where-Object {
    $_.FullName -notmatch $excludedDirectoryPattern
}
$linkPattern = [regex]'\[[^\]]+\]\((?!https?://|mailto:|#)(?<target>[^)#]+)(?:#[^)]+)?\)'

foreach ($file in $markdownFiles) {
    $content = Get-Content -LiteralPath $file.FullName -Raw -Encoding UTF8
    foreach ($match in $linkPattern.Matches($content)) {
        $target = [Uri]::UnescapeDataString($match.Groups['target'].Value.Trim('<', '>'))
        $resolved = Join-Path $file.DirectoryName ($target -replace '/', [IO.Path]::DirectorySeparatorChar)
        if (-not (Test-Path -LiteralPath $resolved)) {
            $relativeFile = $file.FullName.Substring($repoRoot.Length).TrimStart('\')
            $errors.Add("Broken local link in ${relativeFile}: $target")
        }
    }
}

$roadmap = Get-Content -LiteralPath (Join-Path $repoRoot 'docs/product/roadmap.md') -Raw -Encoding UTF8
$backlog = Get-Content -LiteralPath (Join-Path $repoRoot 'docs/product/pmc-backlog.md') -Raw -Encoding UTF8
$expectedStatus = [ordered]@{
    'NEX-PLAT-01' = 'Conclu.do'
    'NEX-PLAT-02' = 'Em execu..o'
    'NEX-PLAT-03' = 'Planejado'
    'NEX-PLAT-04' = 'Planejado'
    'NEX-PLAT-05' = 'Preparado'
    'NEX-PLAT-06' = 'Preparado'
    'NEX-PLAT-07' = 'Preparado'
    'NEX-PLAT-H01' = 'Conclu.do'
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
$tableBlocks = [regex]::Matches($dbml, '(?ms)^Table\s+(?<name>[A-Za-z_][A-Za-z0-9_]*)\s+\{\r?\n(?<body>.*?)^\}')
$duplicateTables = $tableBlocks | ForEach-Object { $_.Groups['name'].Value } | Group-Object | Where-Object { $_.Count -gt 1 }
foreach ($duplicate in $duplicateTables) {
    $errors.Add("DBML duplicate table: $($duplicate.Name)")
}

$allowedForeignKeys = @(
    'profiles->users',
    'devices->users',
    'sessions->users',
    'sessions->devices',
    'update_release_notes->update_releases',
    'update_compatibility_rules->update_releases',
    'downloads->artifacts',
    'campaigns->partners',
    'alert_events->alert_rules'
)
foreach ($block in $tableBlocks) {
    $sourceTable = $block.Groups['name'].Value
    $references = [regex]::Matches($block.Groups['body'].Value, 'ref:\s*[<>-]+\s*(?<target>[A-Za-z_][A-Za-z0-9_]*)\.')
    foreach ($reference in $references) {
        $relation = "$sourceTable->$($reference.Groups['target'].Value)"
        if ($allowedForeignKeys -notcontains $relation) {
            $errors.Add("DBML cross-module or unapproved foreign key: $relation")
        }
    }
}

$requiredTables = @(
    'users', 'profiles', 'devices', 'sessions', 'auth_login_attempts', 'idempotency_records', 'licenses', 'products',
    'downloads', 'partners', 'campaigns', 'contents', 'recommendations', 'notifications',
    'feedbacks', 'audit_logs', 'statistics', 'configurations', 'future_modules',
    'artifacts', 'update_releases', 'update_policies', 'update_release_notes',
    'update_compatibility_rules', 'monitoring_targets', 'alert_rules', 'alert_events'
)
foreach ($table in $requiredTables) {
    if ($dbml -notmatch "(?m)^Table\s+$([regex]::Escape($table))\s+\{") {
        $errors.Add("DBML required table missing: $table")
    }
}

foreach ($legacyTable in @('versions', 'release_notes', 'compatibility_rules')) {
    if ($dbml -match "(?m)^Table\s+$([regex]::Escape($legacyTable))\s+\{") {
        $errors.Add("Legacy ownership table must not exist after hardening: $legacyTable")
    }
}

$artifactBlock = [regex]::Match($dbml, '(?ms)^Table artifacts \{\r?\n(?<body>.*?)^\}').Groups['body'].Value
if ($artifactBlock -match '(?m)^\s+update_release_id\s+uuid[^\r\n]*ref:') {
    $errors.Add('Distribution artifacts must reference Update releases opaquely without a cross-module FK')
}

$requiredPaths = @(
    '/updates/check:',
    '/updates/channels:',
    '/updates/releases/{release_id}:',
    '/updates/releases/{release_id}/notes:',
    '/updates/releases/{release_id}/compatibility:',
    '/distribution/artifacts/{artifact_id}/download:',
    '/admin/updates/releases:',
    '/admin/updates/releases/{release_id}/publish:',
    '/admin/updates/releases/{release_id}/pause:',
    '/admin/updates/releases/{release_id}/resume:',
    '/admin/updates/releases/{release_id}/withdraw:',
    '/admin/updates/releases/{release_id}/rollout:',
    '/admin/updates/policies/{product_id}:',
    '/admin/distribution/artifact-uploads:',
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

foreach ($legacyPath in @('/distribution/releases:', '/distribution/channels:', '/admin/distribution/releases:')) {
    if ($openApi.Contains($legacyPath)) {
        $errors.Add("Legacy API ownership path must not exist after hardening: $legacyPath")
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
    if (-not $manifestSchema.properties.update_release_id) {
        $errors.Add('Distribution manifest must use opaque update_release_id')
    }
    if ($manifestSchema.properties.rollout_percentage -or $manifestSchema.properties.minimum_client_version) {
        $errors.Add('Distribution manifest must not own update rollout or minimum-version policy')
    }
}
catch {
    $errors.Add("Distribution manifest is not valid JSON: $($_.Exception.Message)")
}

try {
    $updateSchema = Get-Content -LiteralPath (Join-Path $repoRoot 'specs/update-check-response.schema.json') -Raw -Encoding UTF8 | ConvertFrom-Json
    if ($updateSchema.title -ne 'NEXACT Update Check Response v1') {
        $errors.Add('Update check schema title/version mismatch')
    }
}
catch {
    $errors.Add("Update check schema is not valid JSON: $($_.Exception.Message)")
}

if ($errors.Count -gt 0) {
    Write-Host "Architecture invalid ($($errors.Count) error(s)):" -ForegroundColor Red
    $errors | ForEach-Object { Write-Host " - $_" -ForegroundColor Red }
    exit 1
}

Write-Host "Architecture valid: $($requiredFiles.Count) artifacts, $($markdownFiles.Count) documents, and $($requiredTables.Count) tables checked." -ForegroundColor Green
