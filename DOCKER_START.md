# 🚀 Быстрый запуск NetVision Pro в Docker

## Запуск одной командой

### Windows:
```cmd
start-docker.bat
```

### Linux/Mac:
```bash
chmod +x start-docker.sh
./start-docker.sh
```

### Или напрямую через Docker Compose:
```bash
cd "netvision-pro (1)"
docker-compose up -d --build
```

## 📦 Что запускается?

Одна команда запускает все необходимые сервисы:

1. **MySQL 8.0** - База данных для Zabbix
2. **Zabbix Server** - Сервер мониторинга
3. **Zabbix Web** - Веб-интерфейс Zabbix
4. **phpMyAdmin** - Управление базой данных
5. **NetVision Pro** - Ваше приложение

## 🌐 Точки доступа

После запуска (подождите 1-2 минуты для инициализации):

- **NetVision Pro**: http://localhost:3002
- **Zabbix Web**: http://localhost:8080
- **phpMyAdmin**: http://localhost:8081

## 🔐 Учетные данные

### Zabbix:
- **Логин**: Admin
- **Пароль**: zabbix

### MySQL (phpMyAdmin):
- **Root пароль**: root_password
- **Zabbix пользователь**: zabbix
- **Zabbix пароль**: zabbix_password

## 📊 Полезные команды

### Просмотр логов всех сервисов:
```bash
docker-compose logs -f
```

### Просмотр логов конкретного сервиса:
```bash
docker-compose logs -f netvision-app
docker-compose logs -f zabbix-server
docker-compose logs -f mysql
```

### Проверка статуса:
```bash
docker-compose ps
```

### Остановка всех сервисов:
```bash
docker-compose down
```

### Остановка с удалением данных:
```bash
docker-compose down -v
```

### Перезапуск конкретного сервиса:
```bash
docker-compose restart netvision-app
```

### Пересборка и перезапуск:
```bash
docker-compose up -d --build
```

## 🔧 Устранение проблем

### Если порты заняты:
Измените порты в `docker-compose.yml`:
```yaml
ports:
  - "3003:3002"  # Вместо 3002
  - "8082:8080"  # Вместо 8080
```

### Если контейнеры не запускаются:
```bash
# Остановите все
docker-compose down

# Удалите старые образы
docker-compose down --rmi all

# Запустите заново
docker-compose up -d --build
```

### Проверка здоровья MySQL:
```bash
docker exec netvision-mysql mysqladmin ping -h localhost -u root -proot_password
```

### Подключение к MySQL:
```bash
docker exec -it netvision-mysql mysql -u zabbix -pzabbix_password zabbix
```

## 📁 Структура томов

Данные сохраняются в Docker volumes:
- `mysql-data` - База данных MySQL
- `./data` - Данные приложения NetVision Pro

## 🌐 Сеть

Все сервисы работают в одной Docker сети `netvision-net`, что позволяет им взаимодействовать друг с другом.

## ⚡ Быстрая проверка

После запуска выполните:
```bash
# Проверка всех контейнеров
docker-compose ps

# Должны быть запущены:
# - netvision-mysql
# - netvision-zabbix-server
# - netvision-zabbix-web
# - netvision-phpmyadmin
# - netvision-app
```

## 🎯 Первый запуск

1. Запустите: `start-docker.bat` (Windows) или `./start-docker.sh` (Linux/Mac)
2. Подождите 1-2 минуты
3. Откройте http://localhost:3002
4. Готово! 🎉
