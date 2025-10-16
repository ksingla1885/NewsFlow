@echo off
setlocal enabledelayedexpansion

title NewsFlow - Starting Full Application
echo ========================================
echo NewsFlow - Professional Newspaper Management System
echo Auto-Starting Full Application (Frontend + Backend)
echo ========================================
echo.

echo This will open TWO separate command windows:
echo - Backend (Spring Boot API) on port 8090
echo - Frontend (React) on port 3000
echo.

REM Check prerequisites
echo Checking prerequisites...
java -version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Java 17+ is required but not found
    echo Please install Java from: https://adoptium.net/
    echo.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js 16+ is required but not found
    echo Please install Node.js from: https://nodejs.org/
    echo.
    echo Press any key to exit...
    pause >nul
    exit /b 1
)

echo [OK] All prerequisites are available
echo.

REM Start Backend
start "NewsFlow Backend" cmd /k "cd /d %~dp0newspaper-management && title NewsFlow Backend && echo Starting Spring Boot Backend... && mvn spring-boot:run"

REM Wait for backend to initialize
echo Waiting for backend to start...
timeout /t 15 /nobreak >nul

REM Start Frontend
start "NewsFlow Frontend" cmd /k "cd /d %~dp0newspaper-frontend && title NewsFlow Frontend && echo Starting React Frontend... && npm start"

echo.
echo ========================================
echo Application Started Successfully!
echo ========================================
echo.
echo Backend API: http://localhost:8090/api
echo Frontend:    http://localhost:3000
echo.
echo Both applications are now running in separate windows.
echo Close the command windows to stop the servers.
echo.
echo This window will remain open.
echo Press any key to close this window...
echo.

REM Keep this window open
pause >nul

echo.
echo Thank you for using NewsFlow!
endlocal
