@echo off
echo ========================================
echo Сканирование локальной сети
echo ========================================
echo.

set /p NETWORK_RANGE="Введите диапазон сети (например, 192.168.1.0/24): "

if "%NETWORK_RANGE%"=="" (
    set NETWORK_RANGE=192.168.1.0/24
    echo Используется диапазон по умолчанию: %NETWORK_RANGE%
)

echo.
echo Запуск сканирования...
echo.

set NETWORK_RANGE=%NETWORK_RANGE%
node scripts\network-scanner.cjs

echo.
pause
