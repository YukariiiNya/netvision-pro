#!/bin/bash

echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║       🌐 NetVision Pro - Установщик v2.0                     ║"
echo "║       Система мониторинга ИТ инфраструктуры                  ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

# Проверка Docker
echo "[1/5] Проверка Docker..."
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен!"
    echo ""
    echo "Установите Docker:"
    echo "  Ubuntu/Debian: sudo apt install docker.io docker-compose"
    echo "  macOS: brew install --cask docker"
    exit 1
fi
echo "✅ Docker найден"

# Проверка Docker Compose
echo "[2/5] Проверка Docker Compose..."
if ! docker compose version &> /dev/null && ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose не найден!"
    exit 1
fi
echo "✅ Docker Compose найден"

# Проверка Node.js
echo "[3/5] Проверка Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не установлен!"
    echo ""
    echo "Установите Node.js:"
    echo "  Ubuntu/Debian: sudo apt install nodejs npm"
    echo "  macOS: brew install node"
    exit 1
fi
echo "✅ Node.js найден"

# Создание .env.local
echo "[4/5] Настройка конфигурации..."
if [ ! -f .env.local ]; then
    cp .env.local.example .env.local 2>/dev/null
    echo "✅ Создан файл .env.local"
else
    echo "✅ Файл .env.local уже существует"
fi

# Установка зависимостей
echo "[5/5] Установка зависимостей npm..."
npm install
if [ $? -ne 0 ]; then
    echo "❌ Ошибка установки зависимостей!"
    exit 1
fi
echo "✅ Зависимости установлены"

echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                    ✅ УСТАНОВКА ЗАВЕРШЕНА!                   ║"
echo "╠══════════════════════════════════════════════════════════════╣"
echo "║                                                              ║"
echo "║  Для запуска выполните одну из команд:                       ║"
echo "║                                                              ║"
echo "║  🐳 Docker (рекомендуется):                                  ║"
echo "║     ./start.sh                                               ║"
echo "║                                                              ║"
echo "║  💻 Локальная разработка:                                    ║"
echo "║     npm run dev                                              ║"
echo "║                                                              ║"
echo "║  📖 Документация: README.md                                  ║"
echo "║                                                              ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""
