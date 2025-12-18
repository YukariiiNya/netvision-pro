# 📡 Интеграция устройств NetVision Pro

## Обзор

NetVision Pro использует единую базу данных для хранения информации об устройствах, которая автоматически синхронизируется с Zabbix. Это обеспечивает централизованное управление устройствами и их мониторинг.

## Архитектура

```
┌─────────────────┐
│  NetVision App  │
│   (Frontend)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│  Devices API    │
│  (Node.js)      │
└────┬───────┬────┘
     │       │
     ▼       ▼
┌─────────┐ ┌──────────┐
│  MySQL  │ │  Zabbix  │
│   DB    │ │   API    │
└─────────┘ └──────────┘
```

## Компоненты

### 1. MySQL Database
- **Таблица `devices`**: Основная информация об устройствах
- **Таблица `devices_extended`**: Расширенная информация (инвентарь, локация и т.д.)
- **Таблица `devices_history`**: История изменений
- **Таблица `device_categories`**: Категории устройств

### 2. Devices API Server
- **Контейнер**: `netvision-devices-api`
- **Порт**: 3004
- **Технология**: Node.js + Express + MySQL2 + Axios
- **Функции**:
  - Автоматическая синхронизация с Zabbix (каждые 5 минут)
  - CRUD операции с устройствами
  - Управление расширенной информацией
  - Статистика и аналитика

### 3. Frontend Integration
- **Сервис**: `devicesService.ts`
- **Функции**: Работа с Devices API из React приложения

## Структура базы данных

### Таблица `devices`

| Поле | Тип | Описание |
|------|-----|----------|
| id | INT | Первичный ключ |
| zabbix_hostid | BIGINT | ID хоста в Zabbix (уникальный) |
| hostname | VARCHAR(255) | Имя хоста (уникальное) |
| device_name | VARCHAR(255) | Отображаемое имя |
| device_type | VARCHAR(100) | Тип устройства |
| ip_address | VARCHAR(45) | IP адрес |
| port | INT | Порт (по умолчанию 10050) |
| status | ENUM | active/inactive/maintenance/disabled |
| availability | TINYINT | Доступность (0-2) |
| zabbix_status | VARCHAR(50) | Статус в Zabbix |
| last_seen | TIMESTAMP | Последняя активность |
| created_at | TIMESTAMP | Дата создания |
| updated_at | TIMESTAMP | Дата обновления |
| synced_at | TIMESTAMP | Дата синхронизации |

### Таблица `devices_extended`

| Поле | Тип | Описание |
|------|-----|----------|
| id | INT | Первичный ключ |
| device_id | INT | FK на devices.id |
| location | VARCHAR(255) | Местоположение |
| inventory_number | VARCHAR(100) | Инвентарный номер |
| serial_number | VARCHAR(100) | Серийный номер |
| manufacturer | VARCHAR(100) | Производитель |
| model | VARCHAR(100) | Модель |
| purchase_date | DATE | Дата покупки |
| warranty_end | DATE | Окончание гарантии |
| responsible_person | VARCHAR(255) | Ответственное лицо |
| department | VARCHAR(255) | Отдел |
| mac_address | VARCHAR(17) | MAC адрес |
| notes | TEXT | Примечания |
| custom_fields | JSON | Дополнительные поля |

## API Endpoints

### GET /api/devices
Получить список всех устройств

**Query параметры:**
- `type` - фильтр по типу устройства
- `status` - фильтр по статусу
- `search` - поиск по имени, hostname или IP

**Пример:**
```bash
curl "http://localhost:3004/api/devices?type=server&status=active"
```

**Ответ:**
```json
{
  "success": true,
  "devices": [...],
  "count": 10
}
```

### GET /api/devices/:id
Получить устройство по ID

**Пример:**
```bash
curl "http://localhost:3004/api/devices/1"
```

### PUT /api/devices/:id/extended
Обновить расширенную информацию об устройстве

**Пример:**
```bash
curl -X PUT "http://localhost:3004/api/devices/1/extended" \
  -H "Content-Type: application/json" \
  -d '{
    "location": "Серверная 1",
    "inventory_number": "INV-001",
    "responsible_person": "Иван Петров"
  }'
```

### POST /api/devices/sync
Запустить синхронизацию с Zabbix

**Пример:**
```bash
curl -X POST "http://localhost:3004/api/devices/sync"
```

**Ответ:**
```json
{
  "success": true,
  "synced": 150,
  "created": 10,
  "updated": 140
}
```

### GET /api/devices/stats
Получить статистику устройств

**Пример:**
```bash
curl "http://localhost:3004/api/devices/stats"
```

**Ответ:**
```json
{
  "success": true,
  "stats": {
    "total": 150,
    "byType": [
      { "device_type": "server", "count": 50 },
      { "device_type": "switch", "count": 30 }
    ],
    "byStatus": [
      { "status": "active", "count": 140 },
      { "status": "maintenance", "count": 10 }
    ]
  }
}
```

### GET /api/health
Проверка здоровья API

**Пример:**
```bash
curl "http://localhost:3004/api/health"
```

## Использование

### Быстрый старт

1. **Запуск системы**:
   ```bash
   init-all.bat
   ```

2. **Тестирование Devices API**:
   ```bash
   test-devices-api.bat
   ```

3. **Ручная синхронизация**:
   ```bash
   curl -X POST http://localhost:3004/api/devices/sync
   ```

### Использование в коде

```typescript
import { devicesService } from './services/devicesService';

// Получить все устройства
const devices = await devicesService.getDevices();

// Получить устройства по типу
const servers = await devicesService.getDevicesByType('server');

// Поиск устройств
const results = await devicesService.searchDevices('192.168');

// Получить статистику
const stats = await devicesService.getStats();

// Синхронизация
const result = await devicesService.syncDevices();
console.log(`Синхронизировано: ${result.synced}`);

// Обновить информацию об устройстве
await devicesService.updateDeviceExtended(1, {
  location: 'Серверная 1',
  inventory_number: 'SRV-001',
  responsible_person: 'Иван Петров'
});
```

## Автоматическая синхронизация

Devices API автоматически синхронизирует устройства из Zabbix каждые 5 минут:

1. Получает список всех хостов из Zabbix
2. Для каждого хоста:
   - Проверяет наличие в БД
   - Создает новую запись или обновляет существующую
   - Синхронизирует статус, IP, порт и другие данные
3. Логирует результаты синхронизации

### Логика синхронизации

```
Zabbix Host → Devices API
├─ Существует в БД?
│  ├─ Да → UPDATE (обновить данные)
│  └─ Нет → INSERT (создать новую запись)
└─ Обновить synced_at timestamp
```

## Типы устройств

Система поддерживает следующие типы устройств:

- `server` - Серверы
- `switch` - Коммутаторы
- `router` - Маршрутизаторы
- `printer` - Принтеры
- `computer` - Рабочие станции
- `unknown` - Неизвестный тип

Тип определяется из тегов Zabbix (tag: "Type" или "type").

## Статусы устройств

- `active` - Активное устройство
- `inactive` - Неактивное
- `maintenance` - На обслуживании
- `disabled` - Отключено

## Мониторинг

### Проверка работы API

```bash
# Проверка здоровья
curl http://localhost:3004/api/health

# Проверка логов
docker logs netvision-devices-api

# Проверка статистики
curl http://localhost:3004/api/devices/stats
```

### Логи синхронизации

Devices API логирует все операции синхронизации:

```
🔄 Starting device sync from Zabbix...
📊 Found 150 hosts in Zabbix
✅ Sync complete: 150 total, 10 created, 140 updated
```

## Резервное копирование

### Экспорт данных устройств

```bash
docker exec netvision-mysql mysqldump -uroot -proot_password zabbix devices devices_extended > devices-backup.sql
```

### Восстановление

```bash
docker exec -i netvision-mysql mysql -uroot -proot_password zabbix < devices-backup.sql
```

## Troubleshooting

### API не отвечает

```bash
# Проверка статуса контейнера
docker ps --filter "name=netvision-devices-api"

# Проверка логов
docker logs netvision-devices-api --tail 50

# Перезапуск
docker restart netvision-devices-api
```

### Синхронизация не работает

1. Проверьте подключение к Zabbix:
   ```bash
   curl http://localhost:8080/api_jsonrpc.php
   ```

2. Проверьте подключение к MySQL:
   ```bash
   docker exec netvision-mysql mysql -uzabbix -pzabbix_password -e "SELECT COUNT(*) FROM devices;"
   ```

3. Проверьте логи API:
   ```bash
   docker logs netvision-devices-api | grep -i error
   ```

### Устройства не появляются в БД

1. Убедитесь, что в Zabbix есть хосты:
   - Откройте http://localhost:8080
   - Перейдите в Configuration → Hosts

2. Запустите ручную синхронизацию:
   ```bash
   curl -X POST http://localhost:3004/api/devices/sync
   ```

3. Проверьте таблицу devices:
   ```bash
   docker exec netvision-mysql mysql -uzabbix -pzabbix_password -e "SELECT * FROM zabbix.devices LIMIT 10;"
   ```

## Интеграция с фронтендом

### Отображение устройств

```typescript
import { devicesService, Device } from './services/devicesService';
import { useState, useEffect } from 'react';

function DevicesList() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDevices();
  }, []);

  async function loadDevices() {
    try {
      const data = await devicesService.getDevices();
      setDevices(data);
    } catch (error) {
      console.error('Failed to load devices:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div>Загрузка...</div>;

  return (
    <div>
      <h2>Устройства ({devices.length})</h2>
      {devices.map(device => (
        <div key={device.id}>
          <h3>{device.device_name}</h3>
          <p>IP: {device.ip_address}</p>
          <p>Тип: {device.device_type}</p>
          <p>Статус: {device.status}</p>
        </div>
      ))}
    </div>
  );
}
```

## Расширение функциональности

### Добавление пользовательских полей

Используйте поле `custom_fields` (JSON) в таблице `devices_extended`:

```sql
UPDATE devices_extended 
SET custom_fields = JSON_SET(
  COALESCE(custom_fields, '{}'),
  '$.custom_field_name',
  'custom_value'
)
WHERE device_id = 1;
```

### Добавление новых типов устройств

Обновите категории в таблице `device_categories`:

```sql
INSERT INTO device_categories (name, description, icon, color)
VALUES ('Медицинское оборудование', 'Медицинские устройства', 'medical', '#dc2626');
```

## Производительность

- **Синхронизация**: ~1-2 секунды на 100 устройств
- **API запросы**: < 100ms для большинства операций
- **Автоматическая синхронизация**: Каждые 5 минут (настраивается)

## Безопасность

1. **Доступ к API**: Рекомендуется добавить аутентификацию
2. **SQL Injection**: Используются prepared statements
3. **Валидация данных**: Все входные данные валидируются
4. **Логирование**: Все операции логируются

## Поддержка

Для получения помощи:
- Проверьте логи: `docker logs netvision-devices-api`
- Запустите тесты: `test-devices-api.bat`
- Проверьте health check: `curl http://localhost:3004/api/health`
