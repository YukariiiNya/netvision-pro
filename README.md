# 🌐 NetVision Pro - Система Мониторинга ИТ Инфраструктуры

Современная система мониторинга сетевого оборудования с интеграцией Zabbix, базой данных и красивыми анимациями.

![Version](https://img.shields.io/badge/version-2.0.0-blue) ![React](https://img.shields.io/badge/React-19.2.0-61dafb) ![TypeScript](https://img.shields.io/badge/TypeScript-5.8.2-3178c6)

## ✨ Возможности

- 🎯 **Дашборд в реальном времени** с метриками и графиками
- 🖥️ **Управление оборудованием** (коммутаторы, роутеры, серверы, принтеры, компьютеры)
- 🔌 **Интеграция с Zabbix** - автоматическая синхронизация
- 👥 **Управление пользователями** с ролями и правами
- 🔐 **LDAP аутентификация** - интеграция с Active Directory/OpenLDAP
- 📥 **Экспорт данных** - JSON и CSV форматы
- 🐳 **Docker поддержка** - запуск одной командой
- 🎨 **Плавные анимации** (Framer Motion)
- 🔔 **Система уведомлений** в реальном времени
- 🗺️ **Топология сети** - визуализация инфраструктуры
- 🎫 **Система поддержки** - тикеты и обращения

## 🚀 Быстрый старт

### 🐳 Вариант 1: Docker (Рекомендуется)

**Запуск одной командой:**

Windows:
```bash
start.bat
```

Linux/Mac:
```bash
chmod +x start.sh
./start.sh
```

Это запустит все сервисы (MySQL, Zabbix, phpMyAdmin, NetVision Pro) автоматически!

### 💻 Вариант 2: Локальная разработка

1. Установка зависимостей:
```bash
npm install
```

2. Запуск Zabbix (Docker):
```bash
docker-compose -f docker-compose.zabbix.yml up -d
```

3. Настройка групп в Zabbix:
```bash
node setup-zabbix-groups.cjs
```

4. Добавление тестовых устройств (опционально):
```bash
node add-test-devices.cjs
```

5. Запуск приложения:
```bash
npm run dev
```

Откройте: **http://localhost:3002**

**Вход:** admin / admin

## 🔧 Доступ к сервисам

| Сервис | URL | Логин | Пароль |
|--------|-----|-------|--------|
| **NetVision Pro** | http://localhost:3002 | admin | admin |
| **Zabbix** | http://localhost:8080 | Admin | zabbix |
| **phpMyAdmin** | http://localhost:8081 | root | root_password |

## 📊 Управление базой данных

### phpMyAdmin (веб-интерфейс):
1. Откройте http://localhost:8081
2. Войдите (root / root_password)
3. Выберите базу `zabbix`
4. Управляйте таблицами:
   - `hosts` - устройства
   - `hostgroup` - группы устройств
   - `items` - метрики
   - `triggers` - триггеры
   - `events` - события

### Через командную строку:
```bash
# Зайти в MySQL контейнер
docker exec -it zabbix-mysql mysql -uroot -proot_password

# Использовать базу Zabbix
USE zabbix;

# Посмотреть устройства
SELECT hostid, host, name, status FROM hosts;

# Посмотреть группы
SELECT groupid, name FROM hstgrp;
```

## 🏗️ Структура проекта

```
netvision-pro/
├── components/              # React компоненты
│   ├── Layout.tsx          # Главный layout
│   ├── EquipmentTable.tsx  # Таблица устройств
│   ├── UserManagement.tsx  # Управление пользователями
│   ├── AddEquipmentModal.tsx
│   ├── NotificationPanel.tsx
│   └── ...
├── services/               # Бизнес-логика
│   ├── dataService.ts     # Главный сервис (БД + Zabbix)
│   ├── zabbixApi.ts       # Zabbix API клиент
│   └── mockData.ts        # Генерация данных
├── hooks/                  # React хуки
│   └── useAnimations.ts   # Анимации
├── docker-compose.zabbix.yml  # Docker конфигурация
├── setup-zabbix-groups.cjs    # Настройка групп
├── add-test-devices.cjs       # Добавление тестовых устройств
├── debug-zabbix-hosts.cjs     # Отладка
└── .env.local                 # Конфигурация
```

## 🔌 Интеграция с Zabbix

### Автоматическая синхронизация:
- ✅ Импорт устройств из Zabbix → NetVision Pro
- ✅ Создание устройств NetVision Pro → Zabbix
- ✅ Обновление метрик каждые 30 секунд
- ✅ Синхронизация алертов
- ✅ Правильное распределение по типам

### Группы устройств в Zabbix:
- **Коммутаторы** (ID: 23)
- **Маршрутизаторы** (ID: 24)
- **Серверы** (ID: 25)
- **Принтеры** (ID: 26)
- **Компьютеры** (ID: 27)

## 🛠️ Управление Docker

```bash
# Запустить все сервисы
docker-compose -f docker-compose.zabbix.yml up -d

# Остановить
docker-compose -f docker-compose.zabbix.yml stop

# Перезапустить
docker-compose -f docker-compose.zabbix.yml restart

# Посмотреть логи
docker-compose -f docker-compose.zabbix.yml logs -f

# Остановить и удалить (данные сохранятся)
docker-compose -f docker-compose.zabbix.yml down

# Полное удаление (включая данные)
docker-compose -f docker-compose.zabbix.yml down -v
```

## 🎨 Технологии

- **React 19.2** + **TypeScript 5.8**
- **Vite 6.2** - сборщик
- **Framer Motion** - анимации
- **Recharts** - графики
- **Axios** - HTTP клиент
- **Tailwind CSS** - стили
- **Docker** - контейнеризация
- **Zabbix 7.0** - мониторинг
- **MySQL 8.0** - база данных
- **phpMyAdmin** - управление БД

## 🔐 LDAP Аутентификация

NetVision Pro поддерживает аутентификацию через LDAP (Active Directory, OpenLDAP).

### ⚠️ Важно: Требуется Backend

**LDAP аутентификация работает только через backend API!**

Библиотека `ldapjs` не может работать в браузере - она требует Node.js окружение. Для production использования необходимо:

1. Создать backend API (Node.js/Express)
2. Реализовать endpoint `/api/auth/ldap`
3. Обработать LDAP аутентификацию на сервере
4. Вернуть результат в frontend

### Текущая реализация (Локальная аутентификация):

**По умолчанию LDAP выключен** (`VITE_LDAP_ENABLED=false`) - используются тестовые учетные записи:
- **Роман Иванович** / `admin123` (admin)
- **Игорь Козлов** / `admin123` (admin)
- **Анна Петрова** / `user123` (user)
- **Дмитрий Сидоров** / `user123` (user)

### Возможности (при наличии backend):
- ✅ Аутентификация через LDAP
- ✅ Автоматическое создание пользователей
- ✅ Назначение ролей по группам LDAP
- ✅ Fallback на локальную аутентификацию
- ✅ Индикатор статуса LDAP на экране входа

**Подробнее:** [LDAP_QUICKSTART.md](./LDAP_QUICKSTART.md) | [LDAP_SETUP.md](./LDAP_SETUP.md)

## 📚 Документация

- **README.md** (этот файл) - Основная документация
- **LDAP_QUICKSTART.md** - 🔐 Быстрый старт LDAP
- **LDAP_SETUP.md** - 🔐 Полное руководство по LDAP
- **FINAL_SUMMARY.md** - Полное описание функционала
- **ZABBIX_WINDOWS_GUIDE.md** - Установка Zabbix на Windows
- **PHPMYADMIN_GUIDE.md** - Работа с phpMyAdmin
- **QUICKSTART.md** - Быстрый старт

## 🔧 Полезные скрипты

```bash
# Настроить группы в Zabbix
node setup-zabbix-groups.cjs

# Добавить 100 тестовых устройств (по 20 каждого типа)
node add-test-devices.cjs

# Отладка: проверить что приходит из Zabbix
node debug-zabbix-hosts.cjs
```

## 🐛 Решение проблем

### Белый экран:
1. Откройте консоль браузера (F12)
2. Проверьте ошибки
3. Перезапустите приложение

### Устройства не синхронизируются:
1. Проверьте что Zabbix запущен: `docker-compose -f docker-compose.zabbix.yml ps`
2. Проверьте `.env.local`
3. Перезапустите NetVision Pro

### Неправильный тип устройства:
1. Проверьте группу в Zabbix (Data collection → Hosts)
2. Устройство должно быть в правильной группе
3. Перезапустите приложение

## 📄 Лицензия

MIT

---

**Сделано с ❤️ для системных администраторов**
