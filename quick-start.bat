@echo off
echo Starting Docker Desktop...
start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe"

echo Waiting for Docker to start (30 seconds)...
timeout /t 30 /nobreak

echo.
echo Starting NetVision Pro with Zabbix...
docker-compose -f "netvision-pro (1)\docker-compose.zabbix.yml" up -d

echo.
echo Done! Access:
echo - Zabbix Web: http://localhost:8080
echo - phpMyAdmin: http://localhost:8081
echo - NetVision Pro: Build and start separately
echo.
pause
