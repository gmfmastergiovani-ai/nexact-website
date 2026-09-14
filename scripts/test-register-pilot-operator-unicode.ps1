$ErrorActionPreference = 'Stop'
$registerScript = Join-Path $PSScriptRoot 'register-pilot-operator.ps1'
$global:submittedNames = [System.Collections.Generic.List[string]]::new()

function global:Read-Host {
    param(
        [string]$Prompt,
        [switch]$AsSecureString
    )
    if (-not $AsSecureString) { throw 'Expected a secure password prompt.' }
    return ConvertTo-SecureString 'SyntheticPasswordOnly123!' -AsPlainText -Force
}

function global:Invoke-RestMethod {
    param(
        [string]$Method,
        [string]$Uri,
        [string]$ContentType,
        [object]$Body
    )
    if ($Method -ne 'Post' -or $ContentType -ne 'application/json; charset=utf-8') {
        throw 'Unexpected registration request.'
    }
    if ($Body -isnot [byte[]]) { throw 'Registration body must be explicit UTF-8 bytes.' }
    $payload = [System.Text.Encoding]::UTF8.GetString($Body) | ConvertFrom-Json
    $global:submittedNames.Add([string]$payload.display_name)
    return [pscustomobject]@{
        display_name = $payload.display_name
        id = '00000000-0000-4000-8000-000000000001'
        status = 'pending'
    }
}

$heloisa = [string]::Concat('Helo', [char]0x00ED, 'sa')
& $registerScript -Email 'heloisa@example.invalid' -DisplayName $heloisa -BaseUrl 'https://example.invalid' | Out-Null
& $registerScript -Email 'giovani@example.invalid' -DisplayName 'Giovani Marques' -BaseUrl 'https://example.invalid' | Out-Null

if ($global:submittedNames.Count -ne 2) { throw 'Expected exactly two accepted identities.' }
if (-not [System.StringComparer]::Ordinal.Equals($global:submittedNames[0], $heloisa)) {
    throw 'The Unicode Heloisa identity was corrupted.'
}

foreach ($invalidName in @('Heloisa', 'Unauthorized Operator')) {
    $rejected = $false
    try {
        & $registerScript -Email 'invalid@example.invalid' -DisplayName $invalidName -BaseUrl 'https://example.invalid' | Out-Null
    }
    catch {
        if ($_.Exception.Message -like '*not an authorized pilot operator*') { $rejected = $true }
    }
    if (-not $rejected) { throw "Unauthorized identity was accepted: $invalidName" }
}

if ($global:submittedNames.Count -ne 2) { throw 'A rejected identity reached registration.' }
Write-Output 'PowerShell Unicode operator regression passed.'
