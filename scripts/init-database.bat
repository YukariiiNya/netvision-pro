@echo off
echo ========================================
echo Инициализация базы данных устройств
echo ========================================
echo.

echo Ожидание запуска MySQL...
timeout /t 5 /nobreak >nul

echo Создание таблиц...
docker exec -i netvision-mysql mysql -uroot -proot_password zabbix < data\init-devices-table.sql

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo Таблицы успешно созданы!
    echo ========================================
) else (
    echo.
    echo ========================================
    echo Ошибка при создании таблиц
    echo ========================================
)

pause
