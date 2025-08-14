@echo off
title Start Backend Servers - Stable Terminals
color 0A

echo.
echo ========================================
echo    Starting Backend Servers
echo    with Stable Terminals
echo ========================================
echo.

echo Starting Enrollment System on port 5000...
start "Enrollment System - Port 5000" cmd /k "cd /d enrollment-system && npm start"

timeout /t 3 /nobreak >nul

echo Starting REGISTRAR-BACK on port 5001...
start "REGISTRAR-BACK - Port 5001" cmd /k "cd /d front-back-RMS\REGISTRAR-BACK && npm run dev"

echo.
echo ========================================
echo    Both servers are starting...
echo ========================================
echo.
echo Each server is running in its own window
echo to prevent terminal flickering.
echo.
echo Wait for both servers to fully start,
echo then test your RMS integration.
echo.
echo Press any key to close this window...
pause >nul
