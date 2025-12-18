@echo off
echo ========================================
echo NetVision Pro - Existing Zabbix Mode
echo ========================================
echo.
echo This will start NetVision Pro and connect
echo to your EXISTING Zabbix installation.
echo.
echo Make sure your Zabbix is running!
echo.

cd "netvision-pro (1)"

REM Проверяем наличие .env.existing
if not exist .env.existing (
    echo ERROR: .env.existing file not found!
    echo Please configure .env.existing with your Zabbix settings.
    pause
    exit /b 1
)

echo Loading configuration from .env.existing...
echo.

docker-compose -f docker-compose.existing.yml --env-file .env.existing down
docker-compose -f docker-compose.existing.yml --env-file .env.existing up -d --build

echo.
echo ========================================
echo NetVision Pro is starting...
echo ========================================
echo.
echo Please wait 30 seconds for initialization.
echo.
echo Access point:
echo - NetVision Pro:    http://localhost:3002
echo.
echo Connecting to your existing Zabbix at:
for /f "tokens=2 delims==" %%a in ('findstr "ZABBIX_URL" .env.existing') do echo - %%a
echo.
echo To view logs: docker-compose -f docker-compose.existing.yml logs -f
echo To stop: docker-compose -f docker-compose.existing.yml down
echo ========================================
pause

