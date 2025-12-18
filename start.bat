@echo off
chcp 65001 >nul
cls

echo 🚀 Запуск NetVision Pro...
echo.

REM Проверка Docker
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker не установлен!
    echo Установите Docker Desktop: https://www.docker.com/products/docker-desktop
    pause
    exit /b 1
)

docker-compose --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker Compose не установлен!
    pause
    exit /b 1
)

echo ✅ Docker установлен
echo.

REM Останавливаем старые контейнеры
echo 🛑 Останавливаем старые контейнеры...
docker-compose down

REM Собираем и запускаем
echo 🔨 Сборка и запуск контейнеров...
docker-compose up -d --build

echo.
echo ⏳ Ожидание запуска сервисов...
timeout /t 10 /nobreak >nul

echo.
echo ✅ NetVision Pro запущен!
echo.
echo 📊 Доступные сервисы:
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo 🌐 NetVision Pro:  http://localhost:3002
echo    Логин: admin / admin
echo.
echo 📈 Zabbix:         http://localhost:8080
echo    Логин: Admin / zabbix
echo.
echo 🗄️  phpMyAdmin:     http://localhost:8081
echo    Логин: root / root_password
echo ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo.
echo 📝 Полезные команды:
echo   docker-compose logs -f          - Просмотр логов
echo   docker-compose stop             - Остановить
echo   docker-compose start            - Запустить
echo   docker-compose restart          - Перезапустить
echo   docker-compose down             - Остановить и удалить
echo.
echo 🎉 Готово! Откройте http://localhost:3002 в браузере
echo.

start http://localhost:3002

pause
