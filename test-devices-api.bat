@echo off
echo ========================================
echo Тестирование Devices API
echo ========================================
echo.

echo [1/5] Проверка здоровья API...
curl -s http://localhost:3004/api/health
echo.
echo.

echo [2/5] Синхронизация устройств из Zabbix...
curl -s -X POST http://localhost:3004/api/devices/sync
echo.
echo.

echo [3/5] Получение статистики устройств...
curl -s http://localhost:3004/api/devices/stats
echo.
echo.

echo [4/5] Получение списка устройств...
curl -s "http://localhost:3004/api/devices?limit=5"
echo.
echo.

echo [5/5] Поиск устройств по типу 'server'...
curl -s "http://localhost:3004/api/devices?type=server"
echo.
echo.

echo ========================================
echo Тест завершен
echo ========================================
echo.

pause
