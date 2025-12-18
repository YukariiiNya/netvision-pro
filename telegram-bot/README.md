# 🤖 Telegram Bot - РЖД-Медицина

Telegram бот для управления системой мониторинга РЖД-Медицина.

## 🚀 Быстрый старт

### 1. Получите токен бота

1. Откройте Telegram и найдите [@BotFather](https://t.me/BotFather)
2. Отправьте команду `/newbot`
3. Следуйте инструкциям и получите токен

### 2. Настройте переменные окружения

Создайте файл `.env` в папке `telegram-bot`:

```env
BOT_TOKEN=your_bot_token_here
ADMIN_IDS=123456789
```

Или добавьте в корневой `.env`:

```env
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_ADMIN_IDS=123456789
```

### 3. Запустите бота

**Через Docker:**
```bash
docker-compose up -d telegram-bot
```

**Локально:**
```bash
cd telegram-bot
pip install -r requirements.txt
python bot.py
```

## 📋 Команды бота

### Основные команды
| Команда | Описание |
|---------|----------|
| `/start` | Запуск бота |
| `/help` | Справка |
| `/status` | Статус системы |
| `/devices` | Список устройств |
| `/alerts` | Активные алерты |
| `/stats` | Статистика |
| `/sync` | Синхронизация с Zabbix |

### Команды устройств
| Команда | Описание |
|---------|----------|
| `/switches` | Коммутаторы |
| `/routers` | Маршрутизаторы |
| `/servers` | Серверы |
| `/printers` | Принтеры |
| `/computers` | Компьютеры |
| `/device_ID` | Детали устройства |

### Администрирование
| Команда | Описание |
|---------|----------|
| `/health` | Проверка здоровья |
| `/problems` | Проблемы Zabbix |

## 🔔 Уведомления

Бот может отправлять уведомления о:
- Критических алертах
- Изменении статуса устройств
- Результатах синхронизации

Настройте `ALERT_CHAT_ID` для получения уведомлений.

## 🔐 Безопасность

- Укажите `ADMIN_IDS` для ограничения доступа
- Храните токен в безопасности
- Не публикуйте `.env` файлы

## 📁 Структура

```
telegram-bot/
├── bot.py              # Главный файл
├── config.py           # Конфигурация
├── api_client.py       # API клиент
├── keyboards.py        # Клавиатуры
├── handlers/
│   ├── commands.py     # Команды
│   ├── callbacks.py    # Callback-кнопки
│   └── device_commands.py
├── requirements.txt
├── Dockerfile
└── README.md
```