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
    # The shipped v1.0.1 release tests are self-contained. Do not copy local
    # conftest.py, extra test modules, pytest settings, or cached bytecode.
    # Local/custom tests are a separate suite and must be configured separately.
    $ReleaseTests=@(
        "test_apex.py",
        "test_auditor_assignment.py",
        "test_automation.py",
        "test_bid_privacy.py",
        "test_contract_workspaces.py",
        "test_mvp_readiness.py",
        "test_nexus.py",
        "test_repair.py",
        "test_v1_release.py",
        "test_worker_reliability.py",
        "test_workspace_access.py",
        "test_workspace_refinement.py",
        "test_integrity.py",
        "test_outcomes.py"
    )
    $Suite=Join-Path $Scratch 'tests'
    New-Item -ItemType Directory -Path $Suite | Out-Null
    foreach ($Name in $ReleaseTests) {
        $Source=Join-Path "$Root\backend\tests" $Name
        if (-not (Test-Path -LiteralPath $Source -PathType Leaf)) { throw "Missing release test: $Name" }
        Copy-Item -LiteralPath $Source -Destination $Suite
    }
    Write-Host "Running $($ReleaseTests.Count) release test modules (local/custom conftest and tests excluded)."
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
try { Check { npm.cmd test }; Check { node --test scripts/open-journal-guard.test.mjs } } finally { Pop-Location }
Write-Host 'Offline checks passed. Live browser, migration, and blockchain acceptance remain separate.' -ForegroundColor Green
