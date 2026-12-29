[CmdletBinding()]
param()
$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$serviceRoot = Join-Path $root '.local-services'
$java = Join-Path $serviceRoot 'java\jdk-17.0.21.1+2-jre\bin\java.exe'
$lt = Join-Path $serviceRoot 'languagetool\LanguageTool-6.6'
$ollama = Join-Path $serviceRoot 'ollama\ollama.exe'
$models = Join-Path $serviceRoot 'ollama-models'
$venvPython = Join-Path $root 'backend\.venv\Scripts\python.exe'
$nodeCommand = Get-Command node.exe -ErrorAction Stop
$node = $nodeCommand.Source
$vite = Join-Path $root 'frontend\node_modules\vite\bin\vite.js'
$pidsFile = Join-Path $serviceRoot 'running-pids.json'

foreach ($required in @($java, (Join-Path $lt 'languagetool-server.jar'), $ollama, $venvPython, $node, $vite)) {
    if (-not (Test-Path -LiteralPath $required)) { throw "Required local file not found: $required" }
}
New-Item -ItemType Directory -Force -Path $models | Out-Null

function Test-PortOpen([int]$Port) {
    $client = [System.Net.Sockets.TcpClient]::new()
    try { $task = $client.ConnectAsync('127.0.0.1', $Port); return $task.Wait(300) -and $client.Connected }
    catch { return $false }
    finally { $client.Dispose() }
}

$ports = @(8010, 11434, 8000, 5173)
foreach ($port in $ports) {
    if (Test-PortOpen $port) { throw "Port $port is already in use. Stop or inspect that service before starting this project." }
}

$started = [ordered]@{}
function Start-Child([string]$Name, [string]$File, [string[]]$Arguments, [string]$WorkingDirectory) {
    $stdout = Join-Path $serviceRoot "$Name.stdout.log"
    $stderr = Join-Path $serviceRoot "$Name.stderr.log"
    $process = Start-Process -FilePath $File -ArgumentList $Arguments -WorkingDirectory $WorkingDirectory -WindowStyle Hidden -PassThru -RedirectStandardOutput $stdout -RedirectStandardError $stderr
    $started[$Name] = $process.Id
    return $process.Id
}

try {
    Start-Child 'languagetool' $java @('-cp', "$(Join-Path $lt 'languagetool-server.jar');$(Join-Path $lt 'libs')\*", 'org.languagetool.server.HTTPServer', '--port', '8010') $lt | Out-Null

    $oldHost = $env:OLLAMA_HOST
    $oldModels = $env:OLLAMA_MODELS
    try {
        $env:OLLAMA_HOST = '127.0.0.1:11434'
        $env:OLLAMA_MODELS = $models
        Start-Child 'ollama' $ollama @('serve') $serviceRoot | Out-Null
    }
    finally {
        if ($null -eq $oldHost) { Remove-Item Env:OLLAMA_HOST -ErrorAction SilentlyContinue } else { $env:OLLAMA_HOST = $oldHost }
        if ($null -eq $oldModels) { Remove-Item Env:OLLAMA_MODELS -ErrorAction SilentlyContinue } else { $env:OLLAMA_MODELS = $oldModels }
    }

    $oldNoProxy = $env:NO_PROXY
    $oldNoProxyLower = $env:no_proxy
    $bypass = 'api.mymemory.translated.net'
    $items = @($oldNoProxy, $oldNoProxyLower) | Where-Object { $_ } | ForEach-Object { $_ -split ',' } | Where-Object { $_ }
    if ($items -notcontains $bypass) { $items += $bypass }
    try {
        $env:NO_PROXY = ($items | Select-Object -Unique) -join ','
        $env:no_proxy = $env:NO_PROXY
        Start-Child 'backend' $venvPython @('manage.py', 'runserver', '127.0.0.1:8000', '--noreload') (Join-Path $root 'backend') | Out-Null
    }
    finally {
        if ($null -eq $oldNoProxy) { Remove-Item Env:NO_PROXY -ErrorAction SilentlyContinue } else { $env:NO_PROXY = $oldNoProxy }
        if ($null -eq $oldNoProxyLower) { Remove-Item Env:no_proxy -ErrorAction SilentlyContinue } else { $env:no_proxy = $oldNoProxyLower }
    }

    Start-Child 'frontend' $node @($vite, '--host', '127.0.0.1') (Join-Path $root 'frontend') | Out-Null
    Set-Content -LiteralPath $pidsFile -Value ($started | ConvertTo-Json) -Encoding ascii

    $deadline = (Get-Date).AddSeconds(90)
    $ready = $false
    while ((Get-Date) -lt $deadline) {
        try {
            $null = Invoke-RestMethod -Method Post -Uri 'http://127.0.0.1:8010/v2/check' -Body @{language='en-US';text='The local service is ready.'} -TimeoutSec 3
            $null = Invoke-RestMethod -Uri 'http://127.0.0.1:11434/api/tags' -TimeoutSec 3
            $null = Invoke-RestMethod -Uri 'http://127.0.0.1:8000/api/spell/ignored/' -TimeoutSec 3
            $null = Invoke-WebRequest -Uri 'http://127.0.0.1:5173/' -UseBasicParsing -TimeoutSec 3
            $ready = $true; break
        } catch { Start-Sleep -Seconds 2 }
    }
    if (-not $ready) { throw 'One or more local services did not become ready. See .local-services logs.' }
    Write-Host 'Started locally: LanguageTool :8010, Ollama :11434, Django :8000, Vite :5173.'
    Write-Host "PIDs recorded in $pidsFile. Stop only these processes with .\stop-local-services.ps1."
    Write-Host "Model data is stored in $models. If absent, run: $ollama pull qwen2.5:1.5b"
}
catch {
    foreach ($id in $started.Values) { Stop-Process -Id $id -Force -ErrorAction SilentlyContinue }
    Remove-Item -LiteralPath $pidsFile -Force -ErrorAction SilentlyContinue
    throw
}
