[CmdletBinding()]
param(
 [Parameter(Mandatory)][ValidateSet('Backup','Restore')][string]$Mode,
 [Parameter(Mandatory)][string]$Service,
 [Parameter(Mandatory)][string]$Archive,
 [string]$ConfirmRestoreService
)
$ErrorActionPreference='Stop'
# Use private libpq service/pass files supplied by the existing platform secret mechanism.
# No connection URL/password is accepted as a command argument.
if($Service -notmatch '^[a-zA-Z0-9_-]+$'){throw 'Use a libpq service identifier'}
$env:PGSERVICE=$Service
function Invoke-PgQuery([string]$Sql){
 $result=& psql -X -w -At -v ON_ERROR_STOP=1 -c $Sql
 if($LASTEXITCODE -ne 0){throw 'Database inspection failed'}
 return ($result -join "`n")
}
$identity=Invoke-PgQuery 'SELECT current_database()'
$resolvedArchive=[IO.Path]::GetFullPath($Archive)
if($Mode -eq 'Backup'){
 if(Test-Path -LiteralPath $resolvedArchive){throw 'Archive exists; refusing overwrite'}
 if(-not(Test-Path -LiteralPath ([IO.Path]::GetDirectoryName($resolvedArchive)))){throw 'Prepare private backup directory first'}
 $migration=Invoke-PgQuery 'SELECT version FROM schema_migrations ORDER BY version'
 & pg_dump -w --format=custom --no-owner --no-acl --file $resolvedArchive
 if($LASTEXITCODE -ne 0){throw 'Backup failed; do not use partial archive'}
 $sha=(Get-FileHash -LiteralPath $resolvedArchive -Algorithm SHA256).Hash
 @{source_service=$Service;source_database=$identity;utc=[DateTime]::UtcNow.ToString('o');sha256=$sha;migrations=$migration} |
  ConvertTo-Json | Set-Content -LiteralPath ($resolvedArchive+'.manifest.json')
 Write-Output 'Backup completed. Archive and manifest are sensitive operational artifacts; retain outside Git.'
}else{
 if($ConfirmRestoreService -ne $Service){throw 'Explicit isolated restore service confirmation required'}
 $manifest=Get-Content -LiteralPath ($resolvedArchive+'.manifest.json') -Raw | ConvertFrom-Json
 if($manifest.source_service -eq $Service -or $manifest.source_database -eq $identity){throw 'Restore target must use a different database and service'}
 if((Get-FileHash -LiteralPath $resolvedArchive -Algorithm SHA256).Hash -ne $manifest.sha256){throw 'Backup checksum mismatch'}
 $objects=Invoke-PgQuery "SELECT count(*) FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE n.nspname NOT IN ('pg_catalog','information_schema') AND n.nspname NOT LIKE 'pg_toast%' AND c.relkind IN ('r','p','v','m','S','f')"
 if($objects -ne '0'){throw 'Restore target is not empty; refusing overwrite'}
 & pg_restore -w --dbname $identity --no-owner --no-acl --exit-on-error --single-transaction $resolvedArchive
 if($LASTEXITCODE -ne 0){throw 'Restore failed'}
 Write-Output 'Restore completed in isolated target. Reapply runtime grants, run checksum preflight/reconciliation, keep admissions paused. No automatic resume.'
}
