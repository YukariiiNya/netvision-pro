@echo off
echo Checking Docker status...
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo Docker is not running!
    echo Please start Docker Desktop manually.
    pause
    exit /b 1
)
echo Docker is running!
docker ps
pause
