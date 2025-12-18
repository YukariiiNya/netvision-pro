@echo off
echo ╔════════════════════════════════════════════════════════╗
echo ║   Проверка всех сервисов NetVision Pro                ║
echo ╚════════════════════════════════════════════════════════╝
echo.

echo [1/6] Проверка контейнеров...
docker ps --format "table {{.Names}}\t{{.Status}}"
echo.

echo [2/6] Проверка LDAP API...
curl -s http://localhost:3003/api/ldap/health
echo.
echo.

echo [3/6] Проверка Devices API...
curl -s http://localhost:3004/api/health
echo.
echo.

echo [4/6] Проверка приложения...
curl -s -o nul -w "HTTP Status: %%{http_code}\n" http://localhost:3002
echo.

echo [5/6] Статистика устройств...
curl -s http://localhost:3004/api/devices/stats
echo.
echo.

echo [6/6] Список устройств...
curl -s http://localhost:3004/api/devices
echo.
echo.

echo ╔════════════════════════════════════════════════════════╗
echo ║              Проверка завершена                        ║
echo ╚════════════════════════════════════════════════════════╝
echo.
echo 📋 Доступ к системе:
echo    🌐 Приложение:     http://localhost:3002
echo    📊 Zabbix:         http://localhost:8080
echo    🗄️  MySQL:          http://localhost:8081
echo    👥 LDAP:           http://localhost:8090
echo    📡 Devices API:    http://localhost:3004
echo    🔐 LDAP API:       http://localhost:3003
echo.

pause
