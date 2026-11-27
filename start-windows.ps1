# Starts the local testnet stack in separate Windows terminals.
param([switch]$Dev,[switch]$Demo)
$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot
# Explicit opt-in for local judging only. Inherited by API/worker processes.
if ($Demo) { $env:APP_ENV = "development"; $env:ENABLE_DEMO_ACCOUNTS = "true"; Write-Warning "Local demo accounts enabled. Use a disposable database and never expose the API publicly." }
$Python = "$Root\backend\.venv\Scripts\python.exe"
if ((-not $Dev) -and (-not (Test-Path "$Root\frontend\.next\BUILD_ID"))) { throw "Run install-windows.ps1 or use -Dev before starting." }
if (-not (Test-Path $Python)) { throw 'Run install-windows.ps1 first.' }
Push-Location "$Root\backend"
try {
    & $Python apply_migrations.py
    if ($LASTEXITCODE -ne 0) { throw 'Database migration failed.' }
    & $Python doctor.py
    if ($LASTEXITCODE -ne 0) { throw 'Configuration preflight failed. Fix the listed issues.' }
} finally { Pop-Location }
function Start-CtWindow([string]$Folder,[string]$Command) {
    $quoted = $Folder.Replace("'", "''")
    $script = "Set-Location -LiteralPath '$quoted'; $Command"
    $encoded = [Convert]::ToBase64String([Text.Encoding]::Unicode.GetBytes($script))
    Start-Process powershell.exe -ArgumentList @('-NoProfile','-NoExit','-EncodedCommand',$encoded)
}
# Do not attach the new worker to a server from an older installation.
foreach ($port in @(8000,3000)) {
    if (Get-NetTCPConnection -State Listen -LocalPort $port -ErrorAction SilentlyContinue) { throw "Port $port is already in use. Stop the existing CleanTender processes before starting." }
}
Start-CtWindow "$Root\backend" '& .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000'
$ready = $false
for ($i=0; $i -lt 30; $i++) {
    try { if ((Invoke-RestMethod http://127.0.0.1:8000/ready -TimeoutSec 2).status -eq 'ready') { $ready=$true; break } } catch {}
    Start-Sleep -Seconds 1
}
if (-not $ready) { throw 'API did not become ready. Inspect the API terminal.' }
Start-CtWindow "$Root\backend" '& .\.venv\Scripts\python.exe -m app.workers.run'
if ($Dev) { Start-CtWindow "$Root\frontend" 'npm.cmd run dev -- --hostname 127.0.0.1' }
else { Start-CtWindow "$Root\frontend" 'npm.cmd start -- --hostname 127.0.0.1' }
Write-Host 'Open http://localhost:3000. Keep all three terminals and Midnight Docker running.'
