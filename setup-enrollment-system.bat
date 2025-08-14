@echo off
echo ========================================
echo Enrollment System Setup Script
echo ========================================
echo.

echo Setting up Enrollment System...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Check if MySQL is running
echo Checking MySQL connection...
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: MySQL might not be installed or not in PATH.
    echo Please ensure MySQL is installed and running.
    echo.
)

echo Installing backend dependencies...
cd enrollment-system
npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies.
    pause
    exit /b 1
)

echo Installing frontend dependencies...
cd client
npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies.
    pause
    exit /b 1
)

cd ..

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Create MySQL database: academic_management
echo 2. Copy env.example to .env and configure database settings
echo 3. Start the backend: npm run dev
echo 4. Start the frontend: cd client && npm start
echo.
echo Default URLs:
echo - Backend: http://localhost:3001
echo - Frontend: http://localhost:3000
echo.
echo Demo credentials:
echo - Student: student@example.com / password123
echo - Registrar: registrar@example.com / password123
echo - Admin: admin@example.com / password123
echo.
pause 