# 🔗 Подключение NetVision Pro к существующему Zabbix

Эта инструкция для запуска NetVision Pro в Docker с подключением к уже работающему Zabbix.

## 📋 Предварительные требования

1. ✅ У вас уже установлен и работает Zabbix
2. ✅ У вас есть доступ к Zabbix API
3. ✅ Docker и Docker Compose установлены

## ⚙️ Настройка

### Шаг 1: Настройте файл `.env.existing`

Откройте файл `.env.existing` и укажите параметры вашего Zabbix:

```env
# URL вашего Zabbix API
ZABBIX_URL=http://host.docker.internal:8080/api_jsonrpc.php

# Учетные данные
ZABBIX_USERNAME=Admin
ZABBIX_PASSWORD=zabbix
```

### 📍 Варианты URL для разных сценариев:

#### Zabbix на том же компьютере (Windows/Mac):
```env
ZABBIX_URL=http://host.docker.internal:8080/api_jsonrpc.php
```

#### Zabbix на том же компьютере (Linux):
```env
ZABBIX_URL=http://172.17.0.1:8080/api_jsonrpc.php
```

#### Zabbix на другом сервере:
```env
ZABBIX_URL=http://192.168.1.100:8080/api_jsonrpc.php
```

#### Zabbix с доменным именем:
```env
ZABBIX_URL=https://zabbix.yourcompany.com/api_jsonrpc.php
```

## 🚀 Запуск

### Windows:
```cmd
start-docker-existing.bat
```

### Linux/Mac:
```bash
chmod +x start-docker-existing.sh
./start-docker-existing.sh
```

### Или напрямую:
```bash
cd "netvision-pro (1)"
docker-compose -f docker-compose.existing.yml --env-file .env.existing up -d --build
```

## 🌐 Доступ

После запуска (подождите 30 секунд):
- **NetVision Pro**: http://localhost:3002

## 🔍 Проверка подключения

### 1. Проверьте логи контейнера:
```bash
docker-compose -f docker-compose.existing.yml logs -f netvision-app
```

### 2. Проверьте доступность Zabbix API:

#### Из контейнера:
```bash
docker exec netvision-app curl -X POST http://host.docker.internal:8080/api_jsonrpc.php \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"apiinfo.version","params":[],"id":1}'
```

#### С вашего компьютера:
```bash
curl -X POST http://localhost:8080/api_jsonrpc.php \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"apiinfo.version","params":[],"id":1}'
```

Должен вернуться ответ с версией Zabbix:
```json
{"jsonrpc":"2.0","result":"6.0.0","id":1}
```

## 🔧 Устранение проблем

### Проблема: "Cannot connect to Zabbix"

#### Решение 1: Проверьте URL
Убедитесь, что URL в `.env.existing` правильный:
```bash
# Проверьте с вашего компьютера
curl http://localhost:8080/api_jsonrpc.php
```

#### Решение 2: Проверьте firewall
Убедитесь, что порт Zabbix открыт:
```bash
# Windows
netstat -an | findstr :8080

# Linux/Mac
netstat -an | grep :8080
```

#### Решение 3: Для Linux используйте IP хоста
Узнайте IP Docker bridge:
```bash
ip addr show docker0
```

Используйте этот IP в `.env.existing`:
```env
ZABBIX_URL=http://172.17.0.1:8080/api_jsonrpc.php
```

### Проблема: "Authentication failed"

Проверьте учетные данные в `.env.existing`:
```env
ZABBIX_USERNAME=Admin
ZABBIX_PASSWORD=ваш_пароль
```

### Проблема: Порт 3002 занят

Измените порт в `docker-compose.existing.yml`:
```yaml
ports:
  - "3003:3002"  # Используйте 3003 вместо 3002
```

## 📊 Полезные команды

### Просмотр логов:
```bash
docker-compose -f docker-compose.existing.yml logs -f
```

### Проверка статуса:
```bash
docker-compose -f docker-compose.existing.yml ps
```

### Остановка:
```bash
docker-compose -f docker-compose.existing.yml down
```

### Перезапуск:
```bash
docker-compose -f docker-compose.existing.yml restart
```

### Пересборка:
```bash
docker-compose -f docker-compose.existing.yml up -d --build
```

## 🔐 Безопасность

### Для production окружения:

1. **Используйте HTTPS** для Zabbix:
```env
ZABBIX_URL=https://zabbix.yourcompany.com/api_jsonrpc.php
```

2. **Создайте отдельного пользователя** в Zabbix с ограниченными правами

3. **Не храните пароли в .env файлах** - используйте Docker secrets:
```bash
echo "your_password" | docker secret create zabbix_password -
```

## 📁 Структура файлов

```
netvision-pro (1)/
├── .env.existing                    # ← Настройки подключения
├── docker-compose.existing.yml      # ← Docker конфигурация
├── start-docker-existing.bat        # ← Запуск для Windows
├── start-docker-existing.sh         # ← Запуск для Linux/Mac
└── data/                            # ← Данные приложения
```

## 🎯 Быстрый старт

1. **Убедитесь, что Zabbix работает**:
   ```bash
   curl http://localhost:8080/api_jsonrpc.php
   ```

2. **Настройте `.env.existing`** с вашими параметрами

3. **Запустите**:
   ```bash
   start-docker-existing.bat  # Windows
   ./start-docker-existing.sh # Linux/Mac
   ```

4. **Откройте**: http://localhost:3002

5. **Готово!** 🎉

## 💡 Советы

- Если Zabbix на том же компьютере, используйте `host.docker.internal` (Windows/Mac) или `172.17.0.1` (Linux)
- Для удаленного Zabbix используйте его IP адрес или доменное имя
- Проверьте логи, если что-то не работает: `docker-compose -f docker-compose.existing.yml logs -f`
- Убедитесь, что между Docker контейнером и Zabbix нет firewall блокировок

