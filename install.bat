@echo off
chcp 65001 >nul
title NetVision Pro - Установка

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║       🌐 NetVision Pro - Установщик v2.0                     ║
echo ║       Система мониторинга ИТ инфраструктуры                  ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

:: Проверка Docker
echo [1/5] Проверка Docker...
docker --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Docker не установлен!
    echo.
    echo Скачайте Docker Desktop: https://www.docker.com/products/docker-desktop
    echo После установки перезапустите этот скрипт.
    pause
    exit /b 1
)
echo ✅ Docker найден

:: Проверка Docker Compose
echo [2/5] Проверка Docker Compose...
docker compose version >nul 2>&1
if %errorlevel% neq 0 (
    docker-compose --version >nul 2>&1
    if %errorlevel% neq 0 (
        echo ❌ Docker Compose не найден!
        pause
        exit /b 1
    )
)
echo ✅ Docker Compose найден

:: Проверка Node.js
echo [3/5] Проверка Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js не установлен!
    echo.
    echo Скачайте Node.js: https://nodejs.org/
    echo Рекомендуется версия 18 LTS или выше.
    pause
    exit /b 1
)
echo ✅ Node.js найден

:: Создание .env.local
echo [4/5] Настройка конфигурации...
if not exist .env.local (
    copy .env.local.example .env.local >nul 2>&1
    echo ✅ Создан файл .env.local
) else (
    echo ✅ Файл .env.local уже существует
)

:: Установка зависимостей
echo [5/5] Установка зависимостей npm...
call npm install
if %errorlevel% neq 0 (
    echo ❌ Ошибка установки зависимостей!
    pause
    exit /b 1
)
echo ✅ Зависимости установлены

echo.
echo ╔══════════════════════════════════════════════════════════════╗
echo ║                    ✅ УСТАНОВКА ЗАВЕРШЕНА!                   ║
echo ╠══════════════════════════════════════════════════════════════╣
echo ║                                                              ║
echo ║  Для запуска выполните одну из команд:                       ║
echo ║                                                              ║
echo ║  🐳 Docker (рекомендуется):                                  ║
echo ║     start.bat                                                ║
echo ║                                                              ║
echo ║  💻 Локальная разработка:                                    ║
echo ║     npm run dev                                              ║
echo ║                                                              ║
echo ║  📖 Документация: README.md                                  ║
echo ║                                                              ║
echo ╚══════════════════════════════════════════════════════════════╝
echo.

pause
