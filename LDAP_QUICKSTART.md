# LDAP - Быстрый старт

## 🚀 Текущий статус

**LDAP отключен** - используется локальная аутентификация с тестовыми учетными записями.

## ⚠️ Важное примечание

**LDAP аутентификация требует backend сервер!**

Текущая реализация - это frontend-only демонстрация архитектуры. Библиотека `ldapjs` не работает в браузере, так как требует Node.js окружение.

Для реального использования LDAP необходимо:
1. Создать backend API (Node.js/Express/Fastify)
2. Реализовать LDAP аутентификацию на сервере
3. Frontend будет вызывать API endpoint вместо прямого подключения к LDAP

## 📋 Тестовые учетные записи (LDAP выключен)

Когда `VITE_LDAP_ENABLED=false` в `.env.local`, используйте эти учетные данные:

### Администраторы:
- **Роман Иванович** / `admin123`
- **Игорь Козлов** / `admin123`

### Пользователи:
- **Анна Петрова** / `user123`
- **Дмитрий Сидоров** / `user123`
- **Елена Смирнова** / `user123`

## 🔐 Как включить LDAP

### Вариант 1: Использовать существующий LDAP сервер

1. Откройте `.env.local`
2. Измените настройки:

```bash
VITE_LDAP_ENABLED=true
VITE_LDAP_URL=ldap://your-ldap-server.com:389
VITE_LDAP_BASE_DN=dc=company,dc=com
VITE_LDAP_USER_FILTER=(uid={username})
VITE_LDAP_ADMIN_GROUP=CN=Admins,OU=Groups,DC=company,DC=com
```

3. Перезапустите приложение: `npm run dev`

### Вариант 2: Запустить тестовый LDAP сервер (Docker)

#### Windows:

```bash
# Запустить LDAP + создать тестовых пользователей
start-ldap-test.bat
```

#### Linux/Mac:

```bash
# Запустить LDAP контейнер
docker-compose -f docker-compose.ldap.yml up -d

# Подождать 15 секунд
sleep 15

# Создать тестовых пользователей
bash scripts/setup-test-ldap.sh
```

#### Тестовые LDAP учетные записи:

После запуска тестового LDAP:

- **admin** / `admin123` (роль: admin)
- **user1** / `password123` (роль: user)
- **user2** / `password456` (роль: user)

#### Обновите `.env.local`:

```bash
VITE_LDAP_ENABLED=true
VITE_LDAP_URL=ldap://localhost:389
VITE_LDAP_BASE_DN=dc=test,dc=local
VITE_LDAP_USER_FILTER=(uid={username})
VITE_LDAP_ADMIN_GROUP=cn=admins,ou=groups,dc=test,dc=local
```

#### Перезапустите приложение:

```bash
npm run dev
```

## 🎯 Как это работает

### Когда LDAP выключен (`VITE_LDAP_ENABLED=false`):
1. Система использует локальные тестовые учетные записи
2. На экране входа отображается список доступных учетных записей
3. Индикатор показывает "Локальная аутентификация"

### Когда LDAP включен (`VITE_LDAP_ENABLED=true`):
1. Система сначала пытается аутентифицировать через LDAP
2. Если LDAP недоступен → автоматический fallback на локальную аутентификацию
3. При первом входе через LDAP создается локальная учетная запись
4. Роли назначаются на основе групп LDAP
5. Индикатор показывает "LDAP включен"

## 🔍 Индикаторы на экране входа

### Статус LDAP:
- 🔵 **Синяя точка (пульсирует)** = LDAP включен
- ⚪ **Серая точка** = Локальная аутентификация

### Информационная панель:
- **LDAP выключен**: Показывает список тестовых учетных записей
- **LDAP включен**: Показывает информацию об LDAP аутентификации

## 📊 Логирование

Все попытки входа логируются в консоль браузера (F12):

```
✅ Local auth successful: Роман Иванович
🔐 Attempting LDAP authentication for: admin
✅ LDAP auth successful: admin
⚠️ LDAP auth failed for user1: Connection timeout
```

## 🛠️ Управление тестовым LDAP

### Запустить:
```bash
docker-compose -f docker-compose.ldap.yml up -d
```

### Остановить:
```bash
docker-compose -f docker-compose.ldap.yml down
```

### Просмотр логов:
```bash
docker logs netvision-ldap
```

### phpLDAPadmin (веб-интерфейс):
- URL: http://localhost:8090
- Login DN: `cn=admin,dc=test,dc=local`
- Password: `admin`

## ❓ Troubleshooting

### Проблема: Не могу войти с тестовыми учетными записями

**Решение**: Убедитесь, что `VITE_LDAP_ENABLED=false` в `.env.local`

### Проблема: LDAP не работает

**Решение**: 
1. Проверьте, что LDAP сервер доступен: `telnet localhost 389`
2. Проверьте логи: `docker logs netvision-ldap`
3. Убедитесь, что тестовые пользователи созданы: запустите `setup-test-ldap.bat` снова

### Проблема: "Database error" в Zabbix

**Решение**: Это отдельная проблема с Zabbix, не связанная с LDAP. Проверьте:
1. Запущен ли Zabbix: `docker ps | findstr zabbix`
2. Правильные ли настройки в `.env.local`:
   ```bash
   VITE_ZABBIX_URL=http://localhost:8080/api_jsonrpc.php
   VITE_ZABBIX_USERNAME=Admin
   VITE_ZABBIX_PASSWORD=zabbix
   ```

## 📚 Дополнительная документация

- **Полное руководство**: [LDAP_SETUP.md](./LDAP_SETUP.md)
- **Спецификация**: [.kiro/specs/ldap-authentication/](../.kiro/specs/ldap-authentication/)

## 🎉 Готово!

Теперь вы можете:
- ✅ Входить с тестовыми учетными записями (LDAP выключен)
- ✅ Включить LDAP и использовать корпоративные учетные данные
- ✅ Запустить тестовый LDAP сервер для разработки
- ✅ Видеть статус LDAP на экране входа
