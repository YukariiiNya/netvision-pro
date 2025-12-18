@echo off
REM Quick start script for LDAP testing on Windows

echo ========================================
echo NetVision Pro - LDAP Test Environment
echo ========================================
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker is not running!
    echo Please start Docker Desktop and try again.
    pause
    exit /b 1
)

echo Step 1: Starting LDAP containers...
docker-compose -f docker-compose.ldap.yml up -d

if %errorlevel% neq 0 (
    echo ERROR: Failed to start LDAP containers!
    pause
    exit /b 1
)

echo.
echo Step 2: Waiting for LDAP to initialize (15 seconds)...
timeout /t 15 /nobreak >nul

echo.
echo Step 3: Setting up test users and groups...
call scripts\setup-test-ldap.bat

echo.
echo ========================================
echo LDAP Test Environment Ready!
echo ========================================
echo.
echo Next steps:
echo 1. Update your .env.local with LDAP settings
echo 2. Run: npm run dev
echo 3. Login with test credentials
echo.
echo To stop LDAP: docker-compose -f docker-compose.ldap.yml down
echo.

pause
