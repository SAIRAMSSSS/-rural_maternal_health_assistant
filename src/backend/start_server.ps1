# Start MAMA-SAFE Backend
Write-Host "Starting MAMA-SAFE Backend Service..." -ForegroundColor Cyan

# Ensure we are in the correct directory
$scriptPath = $MyInvocation.MyCommand.Path
$scriptDir = Split-Path $scriptPath
Set-Location $scriptDir

# Check for Python
if (-not (Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Error "Python not found. Please install Python 3.10+."
    exit 1
}

# Setup Venv
if (-not (Test-Path "venv")) {
    Write-Host "Creating virtual environment..."
    python -m venv venv
}

# Install Dependencies
Write-Host "Installing/Updating dependencies..."
.\venv\Scripts\python -m pip install -r requirements.win.txt

# Check Model
$modelPath = "models/medgemma-4b-it-q4_k_m.gguf"
if (-not (Test-Path $modelPath)) {
    Write-Host "--------------------------------------------------------" -ForegroundColor Yellow
    Write-Host "WARNING: MedGemma model file not found at $modelPath" -ForegroundColor Yellow
    Write-Host "The backend will run in FALLBACK MODE (Rule-based)." -ForegroundColor Yellow
    Write-Host "To enable AI features, download the model (2.1GB) manually."
    Write-Host "--------------------------------------------------------" -ForegroundColor Yellow
}

# Run Server
Write-Host "Starting FastAPI Server on http://localhost:8000..." -ForegroundColor Green
Write-Host "Press Ctrl+C to stop."
.\venv\Scripts\python main.py
