# PowerShell script to start both backend servers with minimal terminal output
# This script completely eliminates terminal flickering by redirecting output

Write-Host "Starting servers with minimal output..." -ForegroundColor Green

# Start Enrollment System server (port 5000)
Write-Host "Starting Enrollment System on port 5000..." -ForegroundColor Yellow
Start-Process powershell -NoExit -Command "cd 'C:\Users\HF\Desktop\INTEGRATIONS\enrollment-system'; npm run start-silent 2>$null"

# Wait a moment for the first server to start
Start-Sleep -Seconds 3

# Start REGISTRAR-BACK server (port 5001)
Write-Host "Starting REGISTRAR-BACK on port 5001..." -ForegroundColor Yellow
Start-Process powershell -NoExit -Command "cd 'C:\Users\HF\Desktop\INTEGRATIONS\front-back-RMS\REGISTRAR-BACK'; npm run start-silent 2>$null"

Write-Host "Both servers are starting..." -ForegroundColor Green
Write-Host "Check the new terminal windows for server status" -ForegroundColor Cyan
Write-Host "Press any key to close this window..." -ForegroundColor Gray

$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
