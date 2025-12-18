#!/bin/bash

echo "🚀 Публикация NetVision Pro на Docker Hub"
echo ""

# Проверка Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker не установлен!"
    exit 1
fi

# Запросить username
read -p "Введите ваш Docker Hub username: " DOCKER_USER

if [ -z "$DOCKER_USER" ]; then
    echo "❌ Username не может быть пустым!"
    exit 1
fi

echo ""
echo "🔐 Вход в Docker Hub..."
docker login

if [ $? -ne 0 ]; then
    echo "❌ Ошибка входа в Docker Hub!"
    exit 1
fi

echo ""
echo "📦 Сборка образа $DOCKER_USER/netvision-pro:latest..."
docker build -t $DOCKER_USER/netvision-pro:latest .

if [ $? -ne 0 ]; then
    echo "❌ Ошибка сборки образа!"
    exit 1
fi

echo ""
echo "📤 Загрузка на Docker Hub..."
docker push $DOCKER_USER/netvision-pro:latest

if [ $? -ne 0 ]; then
    echo "❌ Ошибка загрузки образа!"
    exit 1
fi

echo ""
echo "✅ Готово! Образ опубликован: $DOCKER_USER/netvision-pro:latest"
echo ""
echo "📝 На другом компьютере запустите:"
echo "   docker pull $DOCKER_USER/netvision-pro:latest"
echo ""
echo "💡 Не забудьте обновить docker-compose.yml:"
echo "   netvision-app:"
echo "     image: $DOCKER_USER/netvision-pro:latest"
echo ""
