# PowerShell script to start both backend servers with stable terminals
# This script helps reduce terminal flickering on Windows

Write-Host "🚀 Starting Backend Servers with Stable Terminals..." -ForegroundColor Green
Write-Host ""

# Function to start a server in a new window
function Start-ServerInNewWindow {
    param(
        [string]$ServerName,
        [string]$WorkingDirectory,
        [string]$StartCommand,
        [string]$Port
    )
    
    Write-Host "Starting $ServerName on port $Port..." -ForegroundColor Yellow
    
    # Create a new PowerShell window with specific settings for stability
    Start-Process powershell -ArgumentList @(
        "-NoExit",
        "-Command",
        "cd '$WorkingDirectory'; Write-Host 'Starting $ServerName...' -ForegroundColor Green; $StartCommand"
    ) -WindowStyle Normal
    
    Write-Host "✅ $ServerName started in new window" -ForegroundColor Green
    Start-Sleep -Seconds 2
}

# Start Enrollment System (Port 5000)
Start-ServerInNewWindow -ServerName "Enrollment System" -WorkingDirectory "enrollment-system" -StartCommand "npm start" -Port "5000"

# Start REGISTRAR-BACK (Port 5001)
Start-ServerInNewWindow -ServerName "REGISTRAR-BACK" -WorkingDirectory "front-back-RMS\REGISTRAR-BACK" -StartCommand "npm run dev" -Port "5001"

Write-Host ""
Write-Host "🎯 Both servers are starting in separate windows..." -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Wait for both servers to fully start (look for 'Server running on port' messages)"
Write-Host "   2. Open your RMS frontend in the browser"
Write-Host "   3. Test the approve/reject functionality"
Write-Host ""
Write-Host "💡 Tips for stable terminals:" -ForegroundColor Yellow
Write-Host "   - Each server runs in its own window to prevent interference"
Write-Host "   - Reduced console logging to minimize flickering"
Write-Host "   - Use Ctrl+C in each server window to stop them individually"
Write-Host ""
Write-Host "Press any key to exit this script..."
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
