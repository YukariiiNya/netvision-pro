@echo off
echo ========================================
echo Добавление 500 устройств в систему
echo ========================================
echo.

echo Запуск скрипта добавления устройств...
docker exec netvision-devices-api node /app/server/../scripts/populate-devices-direct.cjs

echo.
echo Готово!
pause
