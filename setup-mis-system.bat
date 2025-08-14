@echo off
echo ========================================
echo    MIS System Setup Script
echo ========================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✓ Node.js is installed
node --version

REM Check if MySQL is running
mysql --version >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: MySQL command not found in PATH
    echo Please ensure MySQL is installed and running
    echo You can continue if MySQL is running on another port/host
)

echo.
echo ========================================
echo    Setting up MIS System Backend
echo ========================================
echo.

cd mis-system

REM Install backend dependencies
echo Installing backend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)

echo ✓ Backend dependencies installed

echo.
echo ========================================
echo    Setting up MIS System Frontend
echo ========================================
echo.

cd client

REM Install frontend dependencies
echo Installing frontend dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install frontend dependencies
    pause
    exit /b 1
)

echo ✓ Frontend dependencies installed

REM Install Tailwind CSS and dependencies
echo Installing Tailwind CSS...
call npm install -D tailwindcss postcss autoprefixer
call npx tailwindcss init -p
if %errorlevel% neq 0 (
    echo WARNING: Tailwind CSS setup may have issues, but continuing...
)

cd ..

echo.
echo ========================================
echo    Environment Configuration
echo ========================================
echo.

REM Copy environment file if it doesn't exist
if not exist .env (
    if exist .env.example (
        copy .env.example .env
        echo ✓ Environment file created from example
        echo Please edit .env file with your database credentials
    ) else (
        echo WARNING: No .env.example file found
        echo You'll need to create a .env file manually
    )
) else (
    echo ✓ Environment file already exists
)

echo.
echo ========================================
echo    Database Setup Instructions
echo ========================================
echo.
echo Please ensure MySQL is running and create the database:
echo.
echo 1. Login to MySQL:
echo    mysql -u root -p
echo.
echo 2. Create database:
echo    CREATE DATABASE academic_management;
echo.
echo 3. Create a user (optional but recommended):
echo    CREATE USER 'mis_user'@'localhost' IDENTIFIED BY 'your_password';
echo    GRANT ALL PRIVILEGES ON academic_management.* TO 'mis_user'@'localhost';
echo    FLUSH PRIVILEGES;
echo.

echo ========================================
echo    Setup Complete!
echo ========================================
echo.
echo To start the MIS system:
echo.
echo 1. Start the backend server:
echo    cd mis-system
echo    npm run dev
echo.
echo 2. In a new terminal, start the frontend:
echo    cd mis-system/client
echo    npm start
echo.
echo 3. Access the application:
echo    Backend API: http://localhost:3002
echo    Frontend UI: http://localhost:3000
echo.
echo Default login credentials:
echo    Admin: admin@university.edu / admin123
echo    Registrar: registrar@university.edu / registrar123
echo    Faculty: faculty@university.edu / faculty123
echo.
echo Note: Update these credentials in production!
echo.

pause