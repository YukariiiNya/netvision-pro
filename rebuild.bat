@echo off
cd /d "%~dp0"
echo ========================================
echo NetVision Pro - Full Rebuild
echo ========================================
echo.
echo Stopping all containers...
docker-compose down -v --remove-orphans
echo.
echo Building and starting all services...
docker-compose up -d --build --force-recreate
echo.
echo ========================================
echo Services:
echo - netvision-mysql       (MySQL)
echo - netvision-zabbix-server
echo - netvision-zabbix-web  (port 8080)
echo - netvision-phpmyadmin  (port 8081)
echo - netvision-ldap        (port 389)
echo - netvision-phpldapadmin (port 8090)
echo - netvision-app         (port 3002)
echo ========================================
echo.
echo Checking status...
docker-compose ps
pause
