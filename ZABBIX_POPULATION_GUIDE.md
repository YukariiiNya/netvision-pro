# Руководство по массовому добавлению устройств в Zabbix

## Описание

Скрипт `populate-zabbix.cjs` автоматически создает тестовые устройства в Zabbix для демонстрации и тестирования системы мониторинга.

## Что создается

По **100 устройств** каждой категории:
- 🔀 **Коммутаторы** (Switches) - 100 шт
- 🌐 **Маршрутизаторы** (Routers) - 100 шт
- 🖥️ **Серверы** (Servers) - 100 шт
- 🖨️ **Принтеры** (Printers) - 100 шт
- 💻 **Компьютеры** (Computers) - 100 шт

**Итого: 500 устройств**

## Особенности

### Теги для каждого устройства

Каждое устройство автоматически получает теги:

1. **Type** - тип устройства (switch, router, server, printer, computer)
2. **Location** - локация (Серверная 1, ЦОД А, Офис 2 этаж и т.д.)
3. **InventoryNumber** - инвентарный номер (SW-0001, RT-0042, SRV-0099 и т.д.)
4. **Environment** - окружение (Production/Development)
5. **Criticality** - критичность (High/Medium/Low)

### IP адреса

Устройства распределяются по подсетям:
- Коммутаторы: `192.168.1.x`
- Маршрутизаторы: `10.0.0.x`
- Серверы: `10.0.10.x`
- Принтеры: `192.168.5.x`
- Компьютеры: `192.168.10.x`

### Группы хостов

Автоматически создаются группы:
- Switches
- Routers
- Servers
- Printers
- Computers

## Запуск скрипта

### Windows (PowerShell)

```powershell
cd "netvision-pro (1)"
powershell -ExecutionPolicy Bypass -File populate-zabbix.ps1
```

### Windows (CMD)

```cmd
cd "netvision-pro (1)"
node scripts\populate-zabbix.cjs
```

### Linux/macOS

```bash
cd "netvision-pro (1)"
node scripts/populate-zabbix.cjs
```

### Docker (из контейнера)

```bash
docker exec -it netvision-app node /app/scripts/populate-zabbix.cjs
```

## Переменные окружения

Можно настроить параметры подключения:

```bash
# Windows PowerShell
$env:ZABBIX_URL="http://localhost:8080/api_jsonrpc.php"
$env:ZABBIX_USER="Admin"
$env:ZABBIX_PASSWORD="zabbix"

# Linux/macOS
export ZABBIX_URL="http://localhost:8080/api_jsonrpc.php"
export ZABBIX_USER="Admin"
export ZABBIX_PASSWORD="zabbix"
```

## Синхронизация с приложением

### Автоматическая синхронизация

Приложение автоматически синхронизируется с Zabbix каждые 60 секунд.

### Ручная синхронизация

В интерфейсе приложения:
1. Перейдите в раздел "Устройства"
2. Нажмите кнопку "Синхронизация с Zabbix"
3. Дождитесь завершения процесса

### Двусторонняя синхронизация

**Из Zabbix в приложение:**
- Устройства, созданные в Zabbix, автоматически появляются в приложении
- Обновления тегов и параметров синхронизируются

**Из приложения в Zabbix:**
- Устройства, созданные в приложении, автоматически создаются в Zabbix
- Изменения параметров синхронизируются обратно

## Примеры использования

### Создание устройств с кастомными параметрами

Отредактируйте `scripts/populate-zabbix.cjs`:

```javascript
const DEVICE_CATEGORIES = {
  switch: { count: 50, template: 'Linux by Zabbix agent', group: 'Switches' },
  router: { count: 30, template: 'Linux by Zabbix agent', group: 'Routers' },
  // ... остальные категории
};
```

### Добавление новых локаций

```javascript
const LOCATIONS = [
  'Серверная 1',
  'Серверная 2',
  'Ваша новая локация',
  // ... добавьте свои
];
```

### Изменение подсетей

```javascript
function generateIP(category, index) {
  const subnets = {
    switch: '192.168.1',
    router: '10.0.0',
    server: '172.16.10',  // Изменено
    // ...
  };
  // ...
}
```

## Фильтрация по тегам в Zabbix

После создания устройств можно фильтровать их по тегам:

1. В Zabbix перейдите: **Configuration → Hosts**
2. Используйте фильтр по тегам:
   - `Type: switch` - только коммутаторы
   - `Location: ЦОД А` - устройства в ЦОД А
   - `Criticality: High` - критичные устройства
   - `Environment: Production` - продакшн устройства

## Удаление тестовых устройств

### Удаление всех устройств категории

В Zabbix:
1. **Configuration → Host groups**
2. Выберите группу (например, "Switches")
3. Нажмите "Delete"

### Удаление по тегам

1. **Configuration → Hosts**
2. Фильтр по тегу (например, `Environment: Development`)
3. Выберите все → "Delete"

### Скрипт очистки

Создайте файл `scripts/cleanup-zabbix.cjs`:

```javascript
// Удаление всех тестовых устройств
const groups = ['Switches', 'Routers', 'Servers', 'Printers', 'Computers'];

for (const group of groups) {
  const hosts = await zabbixRequest('host.get', {
    groupids: [groupId],
    output: ['hostid']
  });
  
  const hostIds = hosts.map(h => h.hostid);
  await zabbixRequest('host.delete', hostIds);
}
```

## Мониторинг процесса

### Логи скрипта

Скрипт выводит подробную информацию:
- ✅ Успешно созданные устройства
- ❌ Ошибки создания
- 📊 Статистика по категориям
- ⏱️ Время выполнения

### Проверка в Zabbix

После выполнения скрипта:
1. Откройте Zabbix: http://localhost:8080
2. Перейдите: **Monitoring → Hosts**
3. Проверьте количество устройств в каждой группе

### Проверка в приложении

1. Откройте NetVision Pro: http://localhost:3002
2. Перейдите в раздел "Устройства"
3. Устройства должны появиться после синхронизации (макс. 60 сек)

## Производительность

### Время выполнения

- 100 устройств: ~30-60 секунд
- 500 устройств: ~3-5 минут
- 1000 устройств: ~8-10 минут

### Оптимизация

Для ускорения создания большого количества устройств:

1. Увеличьте batch size в скрипте
2. Уменьшите задержки между запросами
3. Используйте параллельное создание

```javascript
// Параллельное создание (осторожно с нагрузкой на API)
const promises = [];
for (let i = 1; i <= config.count; i++) {
  promises.push(createHost(...));
  
  if (promises.length >= 10) {
    await Promise.all(promises);
    promises.length = 0;
  }
}
```

## Устранение неполадок

### Ошибка аутентификации

```
❌ Ошибка аутентификации: Login name or password is incorrect
```

**Решение:**
- Проверьте логин/пароль Zabbix
- Убедитесь что Zabbix запущен: `docker ps | grep zabbix`

### Ошибка подключения

```
❌ Ошибка: connect ECONNREFUSED
```

**Решение:**
- Проверьте что Zabbix доступен: http://localhost:8080
- Проверьте URL в переменных окружения

### Устройства уже существуют

```
⚠️  Host already exists
```

**Решение:**
- Скрипт автоматически пропускает существующие устройства
- Для пересоздания удалите устройства в Zabbix

### Недостаточно прав

```
❌ No permissions to referred object
```

**Решение:**
- Используйте учетную запись с правами администратора
- Проверьте роль пользователя в Zabbix

## API Reference

### Создание устройства

```javascript
const hostData = {
  host: 'device-name',
  interfaces: [{
    type: 1,
    main: 1,
    useip: 1,
    ip: '192.168.1.100',
    port: '10050'
  }],
  groups: [{ groupid: '2' }],
  tags: [
    { tag: 'Type', value: 'switch' },
    { tag: 'Location', value: 'Datacenter' }
  ]
};

const result = await zabbixRequest('host.create', hostData);
```

### Обновление устройства

```javascript
const updateData = {
  hostid: '10001',
  tags: [
    { tag: 'Status', value: 'Active' }
  ]
};

await zabbixRequest('host.update', updateData);
```

### Удаление устройства

```javascript
await zabbixRequest('host.delete', ['10001', '10002']);
```

## Дополнительные ресурсы

- [Zabbix API Documentation](https://www.zabbix.com/documentation/current/en/manual/api)
- [Zabbix Host Management](https://www.zabbix.com/documentation/current/en/manual/config/hosts)
- [Zabbix Tags](https://www.zabbix.com/documentation/current/en/manual/config/tags)

---

**Версия:** 1.0  
**Дата:** Декабрь 2025  
**Автор:** NetVision Pro Team
