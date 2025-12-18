# 🔐 LDAP Интеграция NetVision Pro

## Обзор

NetVision Pro полностью интегрирован с OpenLDAP для централизованной аутентификации пользователей. Система поддерживает как LDAP, так и локальную аутентификацию с автоматическим fallback.

## Архитектура

```
┌─────────────────┐
│  NetVision App  │
│   (Frontend)    │
└────────┬────────┘
         │
         ├─────────────────┐
         │                 │
         ▼                 ▼
┌─────────────────┐  ┌──────────────┐
│   LDAP API      │  │   Local DB   │
│  (Node.js)      │  │  (Fallback)  │
└────────┬────────┘  └──────────────┘
         │
         ▼
┌─────────────────┐
│   OpenLDAP      │
│   Server        │
└─────────────────┘
```

## Компоненты

### 1. OpenLDAP Server
- **Контейнер**: `netvision-ldap`
- **Порты**: 389 (LDAP), 636 (LDAPS)
- **Base DN**: `dc=netvision,dc=local`
- **Admin DN**: `cn=admin,dc=netvision,dc=local`
- **Пароль**: `admin`

### 2. LDAP API Server
- **Контейнер**: `netvision-ldap-api`
- **Порт**: 3003
- **Технология**: Node.js + Express + ldapjs
- **Endpoints**:
  - `POST /api/auth/ldap` - Аутентификация
  - `GET /api/ldap/users` - Список пользователей
  - `GET /api/ldap/groups` - Список групп
  - `GET /api/ldap/health` - Проверка здоровья

### 3. Frontend Integration
- **Сервис**: `ldapAuthService.ts`
- **Логика**: LDAP → Local fallback
- **Синхронизация**: Автоматическая синхронизация LDAP пользователей в локальную БД

## Структура LDAP

### Organizational Units (OU)
```
dc=netvision,dc=local
├── ou=users          # Пользователи
└── ou=groups         # Группы
```

### Группы и роли

| Группа LDAP | Роль в системе | Права доступа |
|-------------|----------------|---------------|
| `cn=admins` | admin | Полный доступ |
| `cn=operators` | operator | Управление устройствами |
| `cn=viewers` | viewer | Только просмотр |

### Предустановленные пользователи

#### Администратор
- **Username**: `ipetrov`
- **Password**: `admin123`
- **ФИО**: Иван Петров
- **Email**: ipetrov@netvision.local
- **Группа**: admins

#### Оператор
- **Username**: `msidorova`
- **Password**: `operator123`
- **ФИО**: Мария Сидорова
- **Email**: msidorova@netvision.local
- **Группа**: operators

#### Наблюдатель
- **Username**: `akozlov`
- **Password**: `viewer123`
- **ФИО**: Алексей Козлов
- **Email**: akozlov@netvision.local
- **Группа**: viewers

## Использование

### Быстрый старт

1. **Запуск системы**:
   ```bash
   init-all.bat
   ```

2. **Тестирование LDAP**:
   ```bash
   test-ldap.bat
   ```

3. **Вход в систему**:
   - Откройте http://localhost:3002
   - Используйте учетные данные LDAP

### Добавление нового пользователя

#### Через LDIF файл

Создайте файл `new-user.ldif`:
```ldif
dn: uid=newuser,ou=users,dc=netvision,dc=local
objectClass: inetOrgPerson
objectClass: posixAccount
objectClass: shadowAccount
uid: newuser
cn: Новый Пользователь
sn: Пользователь
givenName: Новый
mail: newuser@netvision.local
userPassword: password123
uidNumber: 10004
gidNumber: 10000
homeDirectory: /home/newuser
loginShell: /bin/bash

dn: cn=operators,ou=groups,dc=netvision,dc=local
changetype: modify
add: member
member: uid=newuser,ou=users,dc=netvision,dc=local
```

Импортируйте:
```bash
docker exec -i netvision-ldap ldapadd -x -D "cn=admin,dc=netvision,dc=local" -w admin -f new-user.ldif
```

#### Через phpLDAPadmin

1. Откройте http://localhost:8090
2. Войдите как admin
3. Перейдите в `ou=users`
4. Создайте нового пользователя
5. Добавьте в нужную группу

### Проверка аутентификации

#### Через curl
```bash
curl -X POST http://localhost:3003/api/auth/ldap \
  -H "Content-Type: application/json" \
  -d "{\"username\":\"ipetrov\",\"password\":\"admin123\"}"
```

#### Через приложение
1. Откройте http://localhost:3002
2. Введите username и password
3. Система автоматически попробует LDAP, затем локальную БД

## Логика аутентификации

### Процесс входа

```
1. Пользователь вводит credentials
   ↓
2. Попытка LDAP аутентификации
   ├─ Успех → Синхронизация в локальную БД → Вход
   └─ Ошибка → Fallback на локальную БД
      ├─ Успех → Вход
      └─ Ошибка → Отказ в доступе
```

### Синхронизация пользователей

При успешной LDAP аутентификации:
1. Проверяется наличие пользователя в локальной БД
2. Если существует - обновляются данные (email, роль, группы)
3. Если нет - создается новый пользователь
4. Обновляется время последней активности

## Управление

### Просмотр пользователей LDAP

```bash
docker exec netvision-ldap ldapsearch -x -b "ou=users,dc=netvision,dc=local"
```

### Просмотр групп

```bash
docker exec netvision-ldap ldapsearch -x -b "ou=groups,dc=netvision,dc=local"
```

### Изменение пароля

```bash
docker exec -it netvision-ldap ldappasswd -x -D "cn=admin,dc=netvision,dc=local" -w admin -s newpassword "uid=username,ou=users,dc=netvision,dc=local"
```

### Удаление пользователя

```bash
docker exec netvision-ldap ldapdelete -x -D "cn=admin,dc=netvision,dc=local" -w admin "uid=username,ou=users,dc=netvision,dc=local"
```

## Резервное копирование

### Экспорт LDAP данных

```bash
docker exec netvision-ldap slapcat > ldap-backup.ldif
```

### Восстановление

```bash
docker exec -i netvision-ldap slapadd -c < ldap-backup.ldif
```

## Troubleshooting

### LDAP сервер не отвечает

```bash
# Проверка статуса
docker logs netvision-ldap

# Перезапуск
docker restart netvision-ldap
```

### LDAP API не работает

```bash
# Проверка логов
docker logs netvision-ldap-api

# Проверка здоровья
curl http://localhost:3003/api/ldap/health
```

### Пользователь не может войти

1. Проверьте, что пользователь существует:
   ```bash
   docker exec netvision-ldap ldapsearch -x -b "ou=users,dc=netvision,dc=local" "(uid=username)"
   ```

2. Проверьте членство в группах:
   ```bash
   docker exec netvision-ldap ldapsearch -x -b "ou=groups,dc=netvision,dc=local" "(member=uid=username,ou=users,dc=netvision,dc=local)"
   ```

3. Проверьте логи аутентификации в браузере (F12 → Console)

### Fallback на локальную БД не работает

Убедитесь, что в `mockData.ts` есть пользователи для fallback:
```typescript
export const MOCK_USERS: User[] = [
  {
    username: 'admin',
    password: 'admin',
    role: 'admin',
    // ...
  }
];
```

## Безопасность

### Рекомендации

1. **Измените пароли по умолчанию** после первого запуска
2. **Используйте LDAPS (SSL/TLS)** в production
3. **Ограничьте доступ к портам** через firewall
4. **Регулярно делайте резервные копии** LDAP данных
5. **Включите аудит** входов в систему
6. **Используйте сложные пароли** для LDAP admin

### Включение SSL/TLS

Для production окружения настройте LDAPS:

1. Сгенерируйте сертификаты
2. Обновите docker-compose.yml:
   ```yaml
   openldap:
     environment:
       LDAP_TLS: "true"
       LDAP_TLS_CRT_FILENAME: "server.crt"
       LDAP_TLS_KEY_FILENAME: "server.key"
       LDAP_TLS_CA_CRT_FILENAME: "ca.crt"
     volumes:
       - ./certs:/container/service/slapd/assets/certs
   ```

## Интеграция с Active Directory

Для интеграции с существующим AD:

1. Обновите переменные окружения в docker-compose.yml:
   ```yaml
   ldap-api:
     environment:
       - LDAP_URL=ldap://your-ad-server:389
       - LDAP_BASE_DN=dc=company,dc=com
       - LDAP_ADMIN_DN=cn=admin,dc=company,dc=com
       - LDAP_USER_SEARCH_BASE=ou=users,dc=company,dc=com
   ```

2. Обновите маппинг ролей в `server/ldap-server.cjs`

## Поддержка

Для получения помощи:
- Проверьте логи: `docker logs netvision-ldap-api`
- Запустите health check: `test-ldap.bat`
- Проверьте документацию: `TROUBLESHOOTING.md`
