@echo off
echo ========================================
echo   NetVision Pro - Full Restart
echo ========================================
echo.

echo [1/4] Stopping all containers...
docker-compose -f docker-compose.full.yml down -v

echo.
echo [2/4] Removing old volumes (clean start)...
docker volume rm netvision-pro_mysql-data 2>nul
docker volume rm netvision-pro_ldap-data 2>nul
docker volume rm netvision-pro_ldap-config 2>nul

echo.
echo [3/4] Building and starting containers...
docker-compose -f docker-compose.full.yml up -d --build

echo.
echo [4/4] Waiting for services to start...
echo This may take 2-3 minutes for Zabbix to initialize database...
timeout /t 30 /nobreak

echo.
echo ========================================
echo   Services URLs:
echo ========================================
echo   NetVision App:    http://localhost:3002
echo   Zabbix Web:       http://localhost:8080  (Admin/zabbix)
echo   phpMyAdmin:       http://localhost:8081  (root/root_password)
echo   phpLDAPadmin:     http://localhost:8090  (cn=admin,dc=test,dc=local / admin)
echo ========================================
echo.
echo Checking container status...
docker-compose -f docker-compose.full.yml ps

pause
