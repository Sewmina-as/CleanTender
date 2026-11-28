# Local acceptance gate: no database migration, wallet reset or blockchain write.
# Use before starting services. Chain rehearsal is separate.
param([switch]$SkipBuild)
$ErrorActionPreference='Stop'
$Root=$PSScriptRoot
$Python="$Root\backend\.venv\Scripts\python.exe"
if (-not (Test-Path $Python)) { throw 'Activate/install the backend virtual environment first.' }
function Check([scriptblock]$cmd) { & $cmd; if ($LASTEXITCODE -ne 0) { throw "Check failed ($LASTEXITCODE)" } }
$Scratch=Join-Path ([IO.Path]::GetTempPath()) ("ct-v1-check-"+[Guid]::NewGuid().ToString('N'))
# Copy only tests and application code, never .env or a persistent database.
New-Item -ItemType Directory -Path $Scratch | Out-Null
try {
    Copy-Item "$Root\backend\app" $Scratch -Recurse
    Copy-Item "$Root\backend\tests" $Scratch -Recurse
    # Python tests run with a controlled environment and no local .env.
    $env:CT_V1_TEST_DIR=$Scratch
    $env:CT_V1_PYTHON=$Python
    Check { & $Python "$Root\tests\run-offline.py" }
} finally {
    Remove-Item Env:CT_V1_TEST_DIR,Env:CT_V1_PYTHON -ErrorAction SilentlyContinue
    Remove-Item -LiteralPath $Scratch -Recurse -Force
}
Push-Location "$Root\frontend"
try {
    Check { node --test tests/*.test.cjs }
    if (-not $SkipBuild) { Check { npm.cmd run build }; Check { npx.cmd --no-install tsc --noEmit } }
} finally { Pop-Location }
Push-Location "$Root\blockchain"
try { Check { npm.cmd test } } finally { Pop-Location }
Write-Host 'Offline checks passed. Live browser, migration, and blockchain acceptance remain separate.' -ForegroundColor Green
