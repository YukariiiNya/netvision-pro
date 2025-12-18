# 🐳 Docker Deployment Guide

## 🚀 Быстрый старт

### Windows
```bash
start.bat
```

### Linux/Mac
```bash
chmod +x start.sh
./start.sh
```

## 📦 Что включено

Docker Compose запускает все необходимые сервисы:

1. **MySQL** - База данных для Zabbix
2. **Zabbix Server** - Сервер мониторинга
3. **Zabbix Web** - Веб-интерфейс Zabbix
4. **phpMyAdmin** - Управление базой данных
5. **NetVision Pro** - Основное приложение

## 🌐 Доступ к сервисам

После запуска откройте в браузере:

| Сервис | URL | Логин | Пароль |
|--------|-----|-------|--------|
| **NetVision Pro** | http://localhost:3002 | admin | admin |
| **Zabbix** | http://localhost:8080 | Admin | zabbix |
| **phpMyAdmin** | http://localhost:8081 | root | root_password |

## 📝 Управление контейнерами

### Просмотр логов
```bash
docker-compose logs -f
```

### Просмотр логов конкретного сервиса
```bash
docker-compose logs -f netvision-app
docker-compose logs -f zabbix-server
```

### Остановить все сервисы
```bash
docker-compose stop
```

### Запустить остановленные сервисы
```bash
docker-compose start
```

### Перезапустить сервисы
```bash
docker-compose restart
```

### Остановить и удалить контейнеры
```bash
docker-compose down
```

### Остановить и удалить контейнеры + volumes (полная очистка)
```bash
docker-compose down -v
```

### Пересобрать приложение
```bash
docker-compose up -d --build netvision-app
```

## 🔧 Настройка

### Изменение портов

Отредактируйте `docker-compose.yml`:

```yaml
services:
  netvision-app:
    ports:
      - "3002:3002"  # Измените первое число (хост-порт)
  
  zabbix-web:
    ports:
      - "8080:8080"  # Zabbix порт
  
  phpmyadmin:
    ports:
      - "8081:80"    # phpMyAdmin порт
```

### Переменные окружения

В `docker-compose.yml` можно изменить:

```yaml
environment:
  - VITE_ZABBIX_URL=http://zabbix-web:8080
  - VITE_ZABBIX_USER=Admin
  - VITE_ZABBIX_PASSWORD=zabbix
```

## 💾 Данные и бэкапы

### Где хранятся данные

- **MySQL данные**: Docker volume `mysql-data`
- **Данные приложения**: `./data` (монтируется в контейнер)

### Создать бэкап базы данных

```bash
docker exec netvision-mysql mysqldump -u root -proot_password zabbix > backup.sql
```

### Восстановить из бэкапа

```bash
docker exec -i netvision-mysql mysql -u root -proot_password zabbix < backup.sql
```

## 🔍 Диагностика проблем

### Проверить статус контейнеров
```bash
docker-compose ps
```

### Проверить использование ресурсов
```bash
docker stats
```

### Войти в контейнер
```bash
docker exec -it netvision-app sh
docker exec -it netvision-mysql bash
```

### Проверить сеть
```bash
docker network inspect netvision-pro_netvision-net
```

## 🆕 Обновление приложения

1. Остановите контейнеры:
```bash
docker-compose down
```

2. Получите последние изменения:
```bash
git pull
```

3. Пересоберите и запустите:
```bash
docker-compose up -d --build
```

## 🌍 Развертывание на другом компьютере

### Вариант 1: С исходным кодом

1. Склонируйте репозиторий:
```bash
git clone <your-repo-url>
cd netvision-pro
```

2. Запустите:
```bash
# Windows
start.bat

# Linux/Mac
./start.sh
```

### Вариант 2: Только Docker образы

1. Создайте образы:
```bash
docker-compose build
docker save netvision-pro_netvision-app > netvision-app.tar
```

2. Перенесите файлы на другой компьютер:
   - `netvision-app.tar`
   - `docker-compose.yml`

3. Загрузите образ:
```bash
docker load < netvision-app.tar
docker-compose up -d
```

## 🔐 Безопасность

### Изменить пароли в production

Отредактируйте `docker-compose.yml`:

```yaml
mysql:
  environment:
    MYSQL_ROOT_PASSWORD: your_secure_password
    MYSQL_PASSWORD: your_secure_password

zabbix-web:
  environment:
    MYSQL_PASSWORD: your_secure_password
```

### Использовать .env файл

Создайте `.env`:
```env
MYSQL_ROOT_PASSWORD=secure_root_pass
MYSQL_PASSWORD=secure_zabbix_pass
ZABBIX_ADMIN_PASSWORD=secure_admin_pass
```

Обновите `docker-compose.yml`:
```yaml
environment:
  MYSQL_ROOT_PASSWORD: ${MYSQL_ROOT_PASSWORD}
```

## 📊 Мониторинг

### Проверить здоровье контейнеров
```bash
docker-compose ps
```

### Просмотр метрик
```bash
docker stats --no-stream
```

## 🆘 Частые проблемы

### Порт уже занят
```
Error: bind: address already in use
```

**Решение**: Измените порт в `docker-compose.yml` или остановите процесс, использующий порт:
```bash
# Windows
netstat -ano | findstr :3002
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :3002
kill -9 <PID>
```

### Недостаточно памяти
```
Error: Cannot allocate memory
```

**Решение**: Увеличьте лимиты в Docker Desktop Settings > Resources

### Контейнер постоянно перезапускается
```bash
docker-compose logs <service-name>
```

Проверьте логи для диагностики проблемы.

## 📚 Дополнительные ресурсы

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Zabbix Docker Documentation](https://www.zabbix.com/documentation/current/manual/installation/containers)

## 🎉 Готово!

Теперь ваше приложение полностью контейнеризовано и может быть развернуто одной командой на любом компьютере с Docker!
