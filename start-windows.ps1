# Starts the verified local stack in separate Windows terminals.
param([switch]$Dev)
$ErrorActionPreference = 'Stop'
$Root = $PSScriptRoot
$Python = "$Root\backend\.venv\Scripts\python.exe"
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
Start-CtWindow "$Root\backend" '& .\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000'
$ready = $false
for ($i=0; $i -lt 30; $i++) {
    try { if ((Invoke-RestMethod http://127.0.0.1:8000/ready -TimeoutSec 2).status -eq 'ready') { $ready=$true; break } } catch {}
    Start-Sleep -Seconds 1
}
if (-not $ready) { throw 'API did not become ready. Inspect the API terminal.' }
Start-CtWindow "$Root\backend" '& .\.venv\Scripts\python.exe -m app.workers.run'
if ($Dev) { Start-CtWindow "$Root\frontend" 'npm.cmd run dev' }
else { Start-CtWindow "$Root\frontend" 'npm.cmd start' }
Write-Host 'Open http://localhost:3000. Keep all three terminals and Midnight Docker running.'
