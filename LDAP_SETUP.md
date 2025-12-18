# LDAP Authentication Setup Guide

## Обзор

NetVision Pro поддерживает аутентификацию через LDAP (Lightweight Directory Access Protocol), включая Active Directory, OpenLDAP и другие LDAP-совместимые серверы.

## Основные возможности

- ✅ Аутентификация пользователей через LDAP
- ✅ Автоматическое создание локальных учетных записей при первом входе
- ✅ Назначение ролей на основе групп LDAP
- ✅ Fallback на локальную аутентификацию при недоступности LDAP
- ✅ Логирование всех попыток входа
- ✅ Простая конфигурация через переменные окружения

## Быстрый старт

### 1. Настройка конфигурации

Скопируйте `.env.local.example` в `.env.local` и настройте параметры LDAP:

```bash
cp .env.local.example .env.local
```

Отредактируйте `.env.local`:

```bash
# Включить LDAP
VITE_LDAP_ENABLED=true

# URL LDAP сервера
VITE_LDAP_URL=ldap://ldap.example.com:389

# Базовый DN для поиска пользователей
VITE_LDAP_BASE_DN=dc=example,dc=com

# Фильтр поиска пользователей
VITE_LDAP_USER_FILTER=(uid={username})

# Группа администраторов
VITE_LDAP_ADMIN_GROUP=CN=Admins,OU=Groups,DC=example,DC=com
```

### 2. Перезапуск приложения

```bash
npm run dev
```

### 3. Вход через LDAP

Теперь вы можете входить используя учетные данные LDAP. При первом входе будет автоматически создана локальная учетная запись.

## Конфигурация для разных LDAP серверов

### OpenLDAP

```bash
VITE_LDAP_ENABLED=true
VITE_LDAP_URL=ldap://openldap.company.local:389
VITE_LDAP_BASE_DN=dc=company,dc=local
VITE_LDAP_USER_FILTER=(uid={username})
VITE_LDAP_ADMIN_GROUP=CN=admins,OU=groups,DC=company,DC=local
```

### Active Directory

```bash
VITE_LDAP_ENABLED=true
VITE_LDAP_URL=ldap://ad.company.com:389
VITE_LDAP_BASE_DN=dc=company,dc=com
VITE_LDAP_USER_FILTER=(sAMAccountName={username})
VITE_LDAP_ADMIN_GROUP=CN=Domain Admins,CN=Users,DC=company,DC=com
```

### LDAP over SSL (LDAPS)

```bash
VITE_LDAP_ENABLED=true
VITE_LDAP_URL=ldaps://ldap.company.com:636
VITE_LDAP_BASE_DN=dc=company,dc=com
VITE_LDAP_USER_FILTER=(uid={username})
VITE_LDAP_ADMIN_GROUP=CN=Admins,OU=Groups,DC=company,DC=com
```

## Управление ролями

### Автоматическое назначение ролей

Роли пользователей определяются на основе членства в группах LDAP:

- **Admin**: Пользователи, входящие в группу `VITE_LDAP_ADMIN_GROUP`
- **User**: Все остальные пользователи

### Пример

Если `VITE_LDAP_ADMIN_GROUP=CN=Admins,OU=Groups,DC=example,DC=com`, то:

- Пользователь с `memberOf: CN=Admins,OU=Groups,DC=example,DC=com` → роль `admin`
- Пользователь без этой группы → роль `user`

## Fallback механизм

Если LDAP сервер недоступен или аутентификация не удалась, система автоматически попытается использовать локальную аутентификацию.

### Порядок аутентификации:

1. **LDAP включен** → Попытка LDAP аутентификации
2. **LDAP не удался** → Fallback на локальную аутентификацию
3. **Локальная не удалась** → Ошибка входа

### Логирование

Все попытки входа логируются:

```
[2024-12-15T10:30:45.123Z] Authentication SUCCESS for user "john.doe" via ldap
[2024-12-15T10:31:12.456Z] Authentication FAILED for user "jane.smith" via ldap+local
```

## Тестирование с локальным LDAP

Для тестирования можно использовать Docker контейнер с OpenLDAP:

### 1. Создайте `docker-compose.ldap.yml`:

```yaml
version: '3.8'
services:
  openldap:
    image: osixia/openldap:latest
    container_name: netvision-ldap
    environment:
      LDAP_ORGANISATION: "Test Company"
      LDAP_DOMAIN: "test.local"
      LDAP_ADMIN_PASSWORD: "admin"
    ports:
      - "389:389"
      - "636:636"
    volumes:
      - ldap_data:/var/lib/ldap
      - ldap_config:/etc/ldap/slapd.d

volumes:
  ldap_data:
  ldap_config:
```

### 2. Запустите контейнер:

```bash
docker-compose -f docker-compose.ldap.yml up -d
```

### 3. Настройте `.env.local`:

```bash
VITE_LDAP_ENABLED=true
VITE_LDAP_URL=ldap://localhost:389
VITE_LDAP_BASE_DN=dc=test,dc=local
VITE_LDAP_USER_FILTER=(uid={username})
VITE_LDAP_ADMIN_GROUP=CN=admins,DC=test,DC=local
```

### 4. Добавьте тестовых пользователей:

```bash
# Подключитесь к контейнеру
docker exec -it netvision-ldap bash

# Создайте LDIF файл
cat > /tmp/users.ldif << EOF
dn: ou=users,dc=test,dc=local
objectClass: organizationalUnit
ou: users

dn: uid=testuser,ou=users,dc=test,dc=local
objectClass: inetOrgPerson
objectClass: posixAccount
objectClass: shadowAccount
uid: testuser
cn: Test User
sn: User
mail: testuser@test.local
userPassword: password123
uidNumber: 10000
gidNumber: 10000
homeDirectory: /home/testuser
EOF

# Импортируйте пользователей
ldapadd -x -D "cn=admin,dc=test,dc=local" -w admin -f /tmp/users.ldif
```

### 5. Войдите с тестовыми данными:

- Username: `testuser`
- Password: `password123`

## Безопасность

### Рекомендации:

1. **Используйте LDAPS** (LDAP over SSL) в production
2. **Не храните пароли** LDAP пользователей локально
3. **Настройте таймауты** для предотвращения зависаний
4. **Логируйте попытки входа** для аудита безопасности
5. **Ограничьте доступ** к `.env.local` файлу

### Что НЕ логируется:

- ❌ Пароли пользователей
- ❌ Токены сессий
- ❌ Чувствительные данные LDAP

### Что логируется:

- ✅ Имя пользователя
- ✅ Результат аутентификации (успех/неудача)
- ✅ Метод аутентификации (ldap/local)
- ✅ Временная метка

## Отключение LDAP

Чтобы отключить LDAP и вернуться к локальной аутентификации:

```bash
VITE_LDAP_ENABLED=false
```

Перезапустите приложение. Все существующие пользователи (включая созданных через LDAP) останутся в системе.

## Troubleshooting

### Проблема: "LDAP connection timeout"

**Решение:**
- Проверьте доступность LDAP сервера: `telnet ldap.example.com 389`
- Увеличьте таймаут: `VITE_LDAP_TIMEOUT=10000`
- Проверьте firewall правила

### Проблема: "LDAP bind failed"

**Решение:**
- Проверьте `VITE_LDAP_BASE_DN` и `VITE_LDAP_USER_FILTER`
- Убедитесь, что пользователь существует в LDAP
- Проверьте формат DN для вашего LDAP сервера

### Проблема: "User not found in LDAP"

**Решение:**
- Проверьте `VITE_LDAP_USER_FILTER` - должен соответствовать вашему LDAP
- Для Active Directory используйте `(sAMAccountName={username})`
- Для OpenLDAP используйте `(uid={username})`

### Проблема: Пользователь не получает роль admin

**Решение:**
- Проверьте `VITE_LDAP_ADMIN_GROUP` - должен точно совпадать с DN группы
- Убедитесь, что пользователь входит в эту группу в LDAP
- Проверьте атрибут `memberOf` пользователя в LDAP

## Дополнительная информация

### Поддерживаемые LDAP серверы:

- ✅ OpenLDAP
- ✅ Active Directory
- ✅ FreeIPA
- ✅ 389 Directory Server
- ✅ Любой LDAP v3 совместимый сервер

### Ограничения текущей реализации:

- Синхронизация пользователей только при входе (нет фоновой синхронизации)
- Одна группа администраторов (нет множественных ролей)
- Нет UI для настройки LDAP (только через .env)
- Нет кэширования LDAP запросов

### Планируемые улучшения:

- [ ] UI для настройки LDAP
- [ ] Множественные группы и роли
- [ ] Фоновая синхронизация пользователей
- [ ] Кэширование LDAP запросов
- [ ] Статистика LDAP аутентификации

## Поддержка

Если у вас возникли проблемы с настройкой LDAP, проверьте:

1. Логи в консоли браузера (F12)
2. Логи аудита в разделе "Администрирование"
3. Доступность LDAP сервера
4. Правильность конфигурации в `.env.local`

Для получения помощи создайте issue с описанием проблемы и логами.
