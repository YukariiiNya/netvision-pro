@echo off
chcp 65001 >nul
cls

echo 🚀 Публикация NetVision Pro на Docker Hub
echo.

REM Проверка Docker
docker --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker не установлен!
    pause
    exit /b 1
)

REM Запросить username
set /p DOCKER_USER="Введите ваш Docker Hub username: "

if "%DOCKER_USER%"=="" (
    echo ❌ Username не может быть пустым!
    pause
    exit /b 1
)

echo.
echo 🔐 Вход в Docker Hub...
docker login

if errorlevel 1 (
    echo ❌ Ошибка входа в Docker Hub!
    pause
    exit /b 1
)

echo.
echo 📦 Сборка образа %DOCKER_USER%/netvision-pro:latest...
docker build -t %DOCKER_USER%/netvision-pro:latest .

if errorlevel 1 (
    echo ❌ Ошибка сборки образа!
    pause
    exit /b 1
)

echo.
echo 📤 Загрузка на Docker Hub...
docker push %DOCKER_USER%/netvision-pro:latest

if errorlevel 1 (
    echo ❌ Ошибка загрузки образа!
    pause
    exit /b 1
)

echo.
echo ✅ Готово! Образ опубликован: %DOCKER_USER%/netvision-pro:latest
echo.
echo 📝 На другом компьютере запустите:
echo    docker pull %DOCKER_USER%/netvision-pro:latest
echo.
echo 💡 Не забудьте обновить docker-compose.yml:
echo    netvision-app:
echo      image: %DOCKER_USER%/netvision-pro:latest
echo.

pause
