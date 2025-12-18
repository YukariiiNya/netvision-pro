# ⚡ Быстрый старт NetVision Pro

## 🚀 Запуск проекта

### Windows
```bash
start.bat
```

### Linux/Mac
```bash
chmod +x start.sh
./start.sh
```

Откройте: **http://localhost:3002**

---

## 👥 Учетные данные

### Администраторы
- **Роман Иванович** / admin123
- **Игорь Козлов** / admin123

### Пользователи
- **Анна Петрова** / user123
- **Дмитрий Сидоров** / user123
- **Елена Смирнова** / user123

---

## 📤 Публикация на Docker Hub

```bash
# Windows
publish.bat

# Linux/Mac
chmod +x publish.sh
./publish.sh
```

---

## 🌍 Запуск на другом компьютере

### Вариант 1: Через Git
```bash
git clone <ваш-репозиторий>
cd netvision-pro
start.bat  # или ./start.sh
```

### Вариант 2: Через Docker Hub
```bash
# Скопируйте docker-compose.yml
# Измените image на: ваш-username/netvision-pro:latest
docker-compose up -d
```

---

## 🛑 Остановка

```bash
docker-compose down
```

---

## 📊 Доступные сервисы

| Сервис | URL | Логин | Пароль |
|--------|-----|-------|--------|
| NetVision Pro | http://localhost:3002 | Роман Иванович | admin123 |
| Zabbix | http://localhost:8080 | Admin | zabbix |
| phpMyAdmin | http://localhost:8081 | root | root_password |

---

## 🎯 Основные возможности

- ✅ Мониторинг оборудования в реальном времени
- ✅ Интеграция с Zabbix
- ✅ Управление пользователями
- ✅ Экспорт данных (JSON/CSV)
- ✅ Система поддержки
- ✅ Топология сети

---

## 📚 Подробная документация

- **DOCKER_GUIDE.md** - Работа с Docker
- **PUBLISH_GUIDE.md** - Публикация проекта
- **README.md** - Полная документация
