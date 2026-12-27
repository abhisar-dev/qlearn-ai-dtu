# QLearn AI — Windows PowerShell Local Development Startup Script
param(
  [int]$BackendPort = 8000,
  [int]$FrontendPort = 3000
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $PSScriptRoot
$BackendDir = Join-Path $RootDir "backend"
$FrontendDir = Join-Path $RootDir "frontend"
$VenvPython = Join-Path $BackendDir ".venv\Scripts\python.exe"
$PythonCmd = if (Test-Path $VenvPython) { $VenvPython } else { "python" }

Write-Host "Running Alembic migrations..." -ForegroundColor Cyan
Push-Location $BackendDir
& $PythonCmd -m alembic upgrade head
Pop-Location

Write-Host "Starting FastAPI + Qiskit Aer backend on http://localhost:$BackendPort ..." -ForegroundColor Green
$BackendProc = Start-Process -FilePath $PythonCmd -ArgumentList "-m","uvicorn","app.main:app","--host","127.0.0.1","--port","$BackendPort","--reload" -WorkingDirectory $BackendDir -PassThru

Write-Host "Starting Next.js frontend on http://localhost:$FrontendPort ..." -ForegroundColor Green
$FrontendProc = Start-Process -FilePath "npm.cmd" -ArgumentList "run","dev","--","-p","$FrontendPort" -WorkingDirectory $FrontendDir -PassThru

Write-Host "QLearn AI running! Press Enter to stop both services." -ForegroundColor Yellow
try {
  [void](Read-Host)
} finally {
  if ($BackendProc -and -not $BackendProc.HasExited) { Stop-Process -Id $BackendProc.Id -Force }
  if ($FrontendProc -and -not $FrontendProc.HasExited) { Stop-Process -Id $FrontendProc.Id -Force }
  Write-Host "Stopped QLearn AI services." -ForegroundColor Cyan
}
