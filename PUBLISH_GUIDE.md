# 📤 Публикация проекта

## 🐳 Публикация на Docker Hub

### 1. Создайте аккаунт на Docker Hub
Зарегистрируйтесь на https://hub.docker.com/

### 2. Войдите в Docker
```bash
docker login
```
Введите ваш username и password от Docker Hub

### 3. Соберите образ с тегом
```bash
docker build -t ваш-username/netvision-pro:latest .
```

Например:
```bash
docker build -t johndoe/netvision-pro:latest .
```

### 4. Загрузите образ на Docker Hub
```bash
docker push ваш-username/netvision-pro:latest
```

### 5. Обновите docker-compose.yml
Замените:
```yaml
netvision-app:
  build:
    context: .
    dockerfile: Dockerfile
```

На:
```yaml
netvision-app:
  image: ваш-username/netvision-pro:latest
```

### 6. Теперь на другом компьютере можно запустить:
```bash
docker-compose pull
docker-compose up -d
```

---

## 📦 Публикация на GitHub

### 1. Создайте репозиторий на GitHub
- Перейдите на https://github.com/new
- Создайте новый репозиторий (например, `netvision-pro`)

### 2. Инициализируйте Git (если еще не сделано)
```bash
git init
git add .
git commit -m "Initial commit: NetVision Pro"
```

### 3. Подключите удаленный репозиторий
```bash
git remote add origin https://github.com/ваш-username/netvision-pro.git
```

### 4. Загрузите код
```bash
git branch -M main
git push -u origin main
```

### 5. Теперь на другом компьютере можно клонировать:
```bash
git clone https://github.com/ваш-username/netvision-pro.git
cd netvision-pro
start.bat  # или ./start.sh
```

---

## 🚀 Быстрая публикация (скрипт)

### Windows (publish.bat)
```batch
@echo off
echo 🚀 Публикация NetVision Pro...

REM Запросить Docker Hub username
set /p DOCKER_USER="Введите ваш Docker Hub username: "

echo.
echo 📦 Сборка образа...
docker build -t %DOCKER_USER%/netvision-pro:latest .

echo.
echo 📤 Загрузка на Docker Hub...
docker push %DOCKER_USER%/netvision-pro:latest

echo.
echo ✅ Готово! Образ опубликован: %DOCKER_USER%/netvision-pro:latest
echo.
echo 📝 На другом компьютере запустите:
echo    docker pull %DOCKER_USER%/netvision-pro:latest
echo    docker-compose up -d
pause
```

### Linux/Mac (publish.sh)
```bash
#!/bin/bash

echo "🚀 Публикация NetVision Pro..."

read -p "Введите ваш Docker Hub username: " DOCKER_USER

echo ""
echo "📦 Сборка образа..."
docker build -t $DOCKER_USER/netvision-pro:latest .

echo ""
echo "📤 Загрузка на Docker Hub..."
docker push $DOCKER_USER/netvision-pro:latest

echo ""
echo "✅ Готово! Образ опубликован: $DOCKER_USER/netvision-pro:latest"
echo ""
echo "📝 На другом компьютере запустите:"
echo "   docker pull $DOCKER_USER/netvision-pro:latest"
echo "   docker-compose up -d"
```

---

## 🌍 Использование на другом компьютере

### Вариант 1: Через Docker Hub (без исходного кода)

1. Создайте файл `docker-compose.yml`:
```yaml
version: '3.8'

services:
  mysql:
    image: mysql:8.0
    container_name: netvision-mysql
    restart: always
    environment:
      MYSQL_DATABASE: zabbix
      MYSQL_USER: zabbix
      MYSQL_PASSWORD: zabbix_password
      MYSQL_ROOT_PASSWORD: root_password
    volumes:
      - mysql-data:/var/lib/mysql
    networks:
      - netvision-net

  zabbix-server:
    image: zabbix/zabbix-server-mysql:latest
    container_name: netvision-zabbix-server
    restart: always
    environment:
      DB_SERVER_HOST: mysql
      MYSQL_DATABASE: zabbix
      MYSQL_USER: zabbix
      MYSQL_PASSWORD: zabbix_password
    ports:
      - "10051:10051"
    depends_on:
      - mysql
    networks:
      - netvision-net

  zabbix-web:
    image: zabbix/zabbix-web-nginx-mysql:latest
    container_name: netvision-zabbix-web
    restart: always
    environment:
      DB_SERVER_HOST: mysql
      MYSQL_DATABASE: zabbix
      MYSQL_USER: zabbix
      MYSQL_PASSWORD: zabbix_password
      ZBX_SERVER_HOST: zabbix-server
      PHP_TZ: Europe/Moscow
    ports:
      - "8080:8080"
    depends_on:
      - mysql
      - zabbix-server
    networks:
      - netvision-net

  netvision-app:
    image: ваш-username/netvision-pro:latest
    container_name: netvision-app
    restart: always
    ports:
      - "3002:3002"
    depends_on:
      - zabbix-web
    networks:
      - netvision-net

volumes:
  mysql-data:

networks:
  netvision-net:
    driver: bridge
```

2. Запустите:
```bash
docker-compose up -d
```

### Вариант 2: Через GitHub (с исходным кодом)

```bash
git clone https://github.com/ваш-username/netvision-pro.git
cd netvision-pro
start.bat  # или ./start.sh
```

---

## 📋 Учетные данные по умолчанию

### NetVision Pro (http://localhost:3002)
**Администраторы:**
- Роман Иванович / admin123
- Игорь Козлов / admin123

**Пользователи:**
- Анна Петрова / user123
- Дмитрий Сидоров / user123
- Елена Смирнова / user123

### Zabbix (http://localhost:8080)
- Admin / zabbix

### phpMyAdmin (http://localhost:8081)
- root / root_password

---

## 🔐 Безопасность

⚠️ **ВАЖНО:** Перед публикацией в production:

1. Измените все пароли в `docker-compose.yml`
2. Используйте `.env` файл для секретов
3. Не коммитьте `.env` в Git (добавьте в `.gitignore`)
4. Используйте Docker secrets для production

---

## 🆘 Проблемы?

### Ошибка "unauthorized: authentication required"
```bash
docker login
```

### Образ не обновляется
```bash
docker-compose pull
docker-compose up -d --force-recreate
```

### Нет места на диске
```bash
docker system prune -a
```
