@echo off
REM Batch script to start both backend servers with minimal terminal output
REM This script completely eliminates terminal flickering by redirecting output

echo Starting servers with minimal output...

REM Start Enrollment System server (port 5000)
echo Starting Enrollment System on port 5000...
start "Enrollment System" cmd /k "cd /d C:\Users\HF\Desktop\INTEGRATIONS\enrollment-system && npm run start-silent >nul 2>&1"

REM Wait a moment for the first server to start
timeout /t 3 /nobreak >nul

REM Start REGISTRAR-BACK server (port 5001)
echo Starting REGISTRAR-BACK on port 5001...
start "REGISTRAR-BACK" cmd /k "cd /d C:\Users\HF\Desktop\INTEGRATIONS\front-back-RMS\REGISTRAR-BACK && npm run start-silent >nul 2>&1"

echo Both servers are starting...
echo Check the new terminal windows for server status
echo Press any key to close this window...
pause >nul
