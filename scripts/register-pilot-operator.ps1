param(
    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$Email,

    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$DisplayName,

    [string]$BaseUrl = 'https://platform-api-pilot.up.railway.app'
)

$authorizedHeloisa = [string]::Concat('Helo', [char]0x00ED, 'sa')
$isAuthorized = [System.StringComparer]::Ordinal.Equals($DisplayName, 'Giovani Marques') -or
    [System.StringComparer]::Ordinal.Equals($DisplayName, $authorizedHeloisa)
if (-not $isAuthorized) {
    throw 'DisplayName is not an authorized pilot operator.'
}

$securePassword = Read-Host "Digite a senha de $DisplayName (minimo 12 caracteres; nao sera exibida)" -AsSecureString
$credential = [System.Management.Automation.PSCredential]::new($Email, $securePassword)
$plainPassword = $credential.GetNetworkCredential().Password

try {
    if ($plainPassword.Length -lt 12) {
        throw 'A senha deve possuir no minimo 12 caracteres.'
    }

    $body = @{
        email = $Email
        password = $plainPassword
        display_name = $DisplayName
        locale = 'pt-BR'
        country_code = 'BR'
        terms_version = 'FOUNDERS-PILOT-LEGAL-MINIMUM-v1'
        privacy_version = 'FOUNDERS-PILOT-LEGAL-MINIMUM-v1'
    } | ConvertTo-Json

    $bodyBytes = [System.Text.Encoding]::UTF8.GetBytes($body)
    $response = Invoke-RestMethod -Method Post -Uri "$BaseUrl/v1/auth/register" -ContentType 'application/json; charset=utf-8' -Body $bodyBytes
    [pscustomobject]@{
        display_name = $response.display_name
        users_id = $response.id
        status = $response.status
    } | Format-List
}
finally {
    $plainPassword = $null
    $bodyBytes = $null
    $credential = $null
    $securePassword.Dispose()
}
