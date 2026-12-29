[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$pidsFile = Join-Path $PSScriptRoot '.local-services\running-pids.json'
if (-not (Test-Path -LiteralPath $pidsFile)) { Write-Host 'No project service PID file found; nothing stopped.'; exit 0 }
$pids = Get-Content -LiteralPath $pidsFile -Raw | ConvertFrom-Json
foreach ($name in @('frontend','backend','ollama','languagetool')) {
    $property = $pids.PSObject.Properties[$name]
    if ($property -and (Get-Process -Id ([int]$property.Value) -ErrorAction SilentlyContinue)) {
        Stop-Process -Id ([int]$property.Value) -Force
        Write-Host "Stopped $name (PID $($property.Value))."
    }
}
Remove-Item -LiteralPath $pidsFile -Force
