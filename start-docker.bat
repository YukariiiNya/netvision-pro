@echo off
echo ========================================
echo NetVision Pro - Docker Deployment
echo ========================================
echo.
echo Starting all services...
echo - MySQL Database
echo - Zabbix Server
echo - Zabbix Web Interface
echo - phpMyAdmin
echo - NetVision Pro Application
echo.

cd "netvision-pro (1)"

docker-compose down
docker-compose up -d --build

echo.
echo ========================================
echo Services are starting...
echo ========================================
echo.
echo Please wait 1-2 minutes for all services to initialize.
echo.
echo Access points:
echo - NetVision Pro:    http://localhost:3002
echo - Zabbix Web:       http://localhost:8080
echo - phpMyAdmin:       http://localhost:8081
echo.
echo Zabbix credentials:
echo - Username: Admin
echo - Password: zabbix
echo.
echo MySQL credentials:
echo - Root password: root_password
echo - Zabbix user: zabbix
echo - Zabbix password: zabbix_password
echo.
echo To view logs: docker-compose logs -f
echo To stop: docker-compose down
echo ========================================
