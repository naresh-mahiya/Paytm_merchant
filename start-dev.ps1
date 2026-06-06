# Paytm Merchant Copilot — Development Startup Script
Write-Host "Starting Paytm Merchant Copilot..." -ForegroundColor Cyan
Write-Host ""

# Check MongoDB
$mongo = Get-Service -Name "MongoDB" -ErrorAction SilentlyContinue
if ($mongo -and $mongo.Status -eq "Running") {
    Write-Host "[OK] MongoDB is running" -ForegroundColor Green
} else {
    Write-Host "[WARN] MongoDB not running. Start it manually." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Starting Backend (port 5000)..." -ForegroundColor Blue
Start-Process -NoNewWindow -FilePath "cmd.exe" -ArgumentList "/c", "cd /d $PSScriptRoot\apps\backend && set MONGODB_URI=mongodb://127.0.0.1:27017/paytm-merchant-copilot && set NODE_ENV=development && npx tsx src/index.ts"

Start-Sleep -Seconds 3

Write-Host "Starting Frontend (port 3000)..." -ForegroundColor Blue
Start-Process -NoNewWindow -FilePath "cmd.exe" -ArgumentList "/c", "cd /d $PSScriptRoot\apps\frontend && npx vite"

Start-Sleep -Seconds 3

Write-Host ""
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host "  Paytm Merchant Copilot is starting!" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Frontend:  http://localhost:3000" -ForegroundColor White
Write-Host "  Backend:   http://localhost:5000" -ForegroundColor White
Write-Host "  API Docs:  http://localhost:5000/health" -ForegroundColor White
Write-Host ""
Write-Host "  Demo Login:" -ForegroundColor Yellow
Write-Host "    Email:    demo@paytm.com" -ForegroundColor White
Write-Host "    Password: Demo@1234" -ForegroundColor White
Write-Host ""
Write-Host "  Press Ctrl+C to stop" -ForegroundColor Gray
