#!/bin/bash

echo "🚀 Запуск NetVision Pro..."
echo ""

# Проверка Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен!"
    echo "Установите Docker: https://docs.docker.com/get-docker/"
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose не установлен!"
    echo "Установите Docker Compose: https://docs.docker.com/compose/install/"
    exit 1
fi

echo "✅ Docker установлен"
echo ""

# Останавливаем старые контейнеры
echo "🛑 Останавливаем старые контейнеры..."
docker-compose down

# Собираем и запускаем
echo "🔨 Сборка и запуск контейнеров..."
docker-compose up -d --build

echo ""
echo "⏳ Ожидание запуска сервисов..."
sleep 10

echo ""
echo "✅ NetVision Pro запущен!"
echo ""
echo "📊 Доступные сервисы:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "🌐 NetVision Pro:  http://localhost:3002"
echo "   Логин: admin / admin"
echo ""
echo "📈 Zabbix:         http://localhost:8080"
echo "   Логин: Admin / zabbix"
echo ""
echo "🗄️  phpMyAdmin:     http://localhost:8081"
echo "   Логин: root / root_password"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "📝 Полезные команды:"
echo "  docker-compose logs -f          - Просмотр логов"
echo "  docker-compose stop             - Остановить"
echo "  docker-compose start            - Запустить"
echo "  docker-compose restart          - Перезапустить"
echo "  docker-compose down             - Остановить и удалить"
echo ""
echo "🎉 Готово! Откройте http://localhost:3002 в браузере"
