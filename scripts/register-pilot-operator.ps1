param(
    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$Email,

    [Parameter(Mandatory = $true)]
    [ValidateSet('Giovani Marques', 'Heloísa')]
    [string]$DisplayName,

    [string]$BaseUrl = 'https://platform-api-pilot.up.railway.app'
)

$securePassword = Read-Host "Digite a senha de $DisplayName (mínimo 12 caracteres; não será exibida)" -AsSecureString
$credential = [System.Management.Automation.PSCredential]::new($Email, $securePassword)
$plainPassword = $credential.GetNetworkCredential().Password

try {
    if ($plainPassword.Length -lt 12) {
        throw 'A senha deve possuir no mínimo 12 caracteres.'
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

    $response = Invoke-RestMethod -Method Post -Uri "$BaseUrl/v1/auth/register" -ContentType 'application/json' -Body $body
    [pscustomobject]@{
        display_name = $response.display_name
        users_id = $response.id
        status = $response.status
    } | Format-List
}
finally {
    $plainPassword = $null
    $credential = $null
    $securePassword.Dispose()
}
