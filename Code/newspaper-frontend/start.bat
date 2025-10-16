@echo off
title NewsFlow Frontend - React Application
echo ========================================
echo NewsFlow Frontend Application
echo Version 1.0.0 - Production Ready
echo ========================================
echo.

REM Check Node.js
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is required but not found
    echo Please install Node.js from: https://nodejs.org/
    pause
    exit /b 1
)
echo [OK] Node.js is available

REM Check npm
npm --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] npm is required but not found
    pause
    exit /b 1
)
echo [OK] npm is available
echo.

REM Install dependencies if needed
if not exist "node_modules" (
    echo Installing production dependencies...
    npm install --production
    if %errorlevel% neq 0 (
        echo [ERROR] Failed to install dependencies
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed successfully
    echo.
)

echo ========================================
echo Starting NewsFlow Frontend
echo ========================================
echo.
echo Frontend URL: http://localhost:3000
echo Backend API: http://localhost:8090/api
echo.
echo The application will open automatically in your browser.
echo Press Ctrl+C to stop the development server.
echo.

npm start
