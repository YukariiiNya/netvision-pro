"""
Обработчики команд бота
"""
from aiogram import Router, F
from aiogram.types import Message
from aiogram.filters import Command, CommandStart
from keyboards import get_main_menu, get_devices_menu, get_alerts_menu, get_settings_menu
from api_client import api_client
from config import ADMIN_IDS

router = Router()


def is_admin(user_id: int) -> bool:
    """Проверка на администратора"""
    return user_id in ADMIN_IDS or not ADMIN_IDS  # Если список пуст - все админы


@router.message(CommandStart())
async def cmd_start(message: Message):
    """Команда /start"""
    user_name = message.from_user.first_name
    
    welcome_text = f"""
🏥 <b>РЖД-Медицина | Система мониторинга</b>

Добро пожаловать, {user_name}! 👋

Я бот для управления системой мониторинга сетевого оборудования.

<b>Доступные функции:</b>
• 📊 Просмотр статуса системы
• 🖥 Управление устройствами
• 🚨 Мониторинг алертов
• 📈 Статистика и отчёты
• 🔄 Синхронизация с Zabbix

Используйте меню ниже для навигации.
"""
    await message.answer(welcome_text, reply_markup=get_main_menu(), parse_mode="HTML")


@router.message(Command("help"))
@router.message(F.text == "❓ Помощь")
async def cmd_help(message: Message):
    """Команда /help"""
    help_text = """
📖 <b>Справка по командам</b>

<b>Основные команды:</b>
/start - Запустить бота
/status - Статус системы
/devices - Список устройств
/alerts - Активные алерты
/stats - Статистика
/sync - Синхронизация с Zabbix
/help - Эта справка

<b>Быстрые команды:</b>
/switches - Коммутаторы
/routers - Маршрутизаторы
/servers - Серверы
/printers - Принтеры

<b>Администрирование:</b>
/health - Проверка здоровья системы
/problems - Проблемы Zabbix
"""
    await message.answer(help_text, parse_mode="HTML")


@router.message(Command("status"))
@router.message(F.text == "📊 Статус системы")
async def cmd_status(message: Message):
    """Статус системы"""
    await message.answer("⏳ Получаю статус системы...")
    
    try:
        health = await api_client.health_check()
        stats = await api_client.get_device_stats()
        
        status_emoji = "✅" if health.get("success") else "❌"
        mysql_status = "✅" if health.get("mysql") == "connected" else "❌"
        zabbix_status = "✅" if health.get("zabbix") == "connected" else "❌"

        total = stats.get("total", 0)
        by_type = stats.get("byType", [])
        by_status = stats.get("byStatus", [])
        
        type_stats = "\n".join([f"  • {t['device_type']}: {t['count']}" for t in by_type]) or "  Нет данных"
        status_stats = "\n".join([f"  • {s['status']}: {s['count']}" for s in by_status]) or "  Нет данных"
        
        status_text = f"""
{status_emoji} <b>Статус системы РЖД-Медицина</b>

<b>Подключения:</b>
{mysql_status} MySQL Database
{zabbix_status} Zabbix Server

<b>Устройства:</b> {total} шт.

<b>По типам:</b>
{type_stats}

<b>По статусу:</b>
{status_stats}

🕐 Обновлено: сейчас
"""
        await message.answer(status_text, parse_mode="HTML")
    except Exception as e:
        await message.answer(f"❌ Ошибка получения статуса: {str(e)}")


@router.message(Command("devices"))
@router.message(F.text == "🖥 Устройства")
async def cmd_devices(message: Message):
    """Список устройств"""
    await message.answer("🖥 <b>Выберите тип устройств:</b>", 
                        reply_markup=get_devices_menu(), 
                        parse_mode="HTML")


@router.message(Command("alerts"))
@router.message(F.text == "🚨 Алерты")
async def cmd_alerts(message: Message):
    """Алерты"""
    await message.answer("🚨 <b>Управление алертами:</b>", 
                        reply_markup=get_alerts_menu(), 
                        parse_mode="HTML")


@router.message(Command("stats"))
@router.message(F.text == "📈 Статистика")
async def cmd_stats(message: Message):
    """Статистика"""
    await message.answer("⏳ Собираю статистику...")
    
    try:
        devices = await api_client.get_devices()
        stats = await api_client.get_device_stats()
        
        # Подсчёт метрик
        total = len(devices)
        active = len([d for d in devices if d.get("status") == "active"])
        offline = total - active
        
        # Средние значения
        avg_availability = sum(d.get("availability", 0) for d in devices) / total if total > 0 else 0
        
        stats_text = f"""
📈 <b>Статистика системы</b>

<b>Общая информация:</b>
• Всего устройств: {total}
• Активных: {active} ✅
• Офлайн: {offline} ❌
• Доступность: {avg_availability:.1f}%

<b>Распределение по типам:</b>
• 🔌 Коммутаторы: {len([d for d in devices if d.get('device_type') == 'switch'])}
• 🌐 Маршрутизаторы: {len([d for d in devices if d.get('device_type') == 'router'])}
• 🖥 Серверы: {len([d for d in devices if d.get('device_type') == 'server'])}
• 🖨 Принтеры: {len([d for d in devices if d.get('device_type') == 'printer'])}
• 💻 Компьютеры: {len([d for d in devices if d.get('device_type') == 'computer'])}
"""
        await message.answer(stats_text, parse_mode="HTML")
    except Exception as e:
        await message.answer(f"❌ Ошибка: {str(e)}")


@router.message(Command("sync"))
@router.message(F.text == "🔄 Синхронизация")
async def cmd_sync(message: Message):
    """Синхронизация с Zabbix"""
    if not is_admin(message.from_user.id):
        await message.answer("⛔ У вас нет прав для этой операции")
        return
    
    await message.answer("🔄 Запускаю синхронизацию с Zabbix...")
    
    try:
        result = await api_client.sync_devices()
        
        if result.get("success"):
            sync_text = f"""
✅ <b>Синхронизация завершена!</b>

• Синхронизировано: {result.get('synced', 0)}
• Создано: {result.get('created', 0)}
• Обновлено: {result.get('updated', 0)}
"""
        else:
            sync_text = f"❌ Ошибка синхронизации: {result.get('error', 'Неизвестная ошибка')}"
        
        await message.answer(sync_text, parse_mode="HTML")
    except Exception as e:
        await message.answer(f"❌ Ошибка: {str(e)}")


@router.message(F.text == "⚙️ Настройки")
async def cmd_settings(message: Message):
    """Настройки"""
    await message.answer("⚙️ <b>Настройки:</b>", 
                        reply_markup=get_settings_menu(), 
                        parse_mode="HTML")


@router.message(Command("health"))
async def cmd_health(message: Message):
    """Проверка здоровья системы"""
    await message.answer("🏥 Проверяю состояние компонентов...")
    
    try:
        health = await api_client.health_check()
        
        components = [
            ("MySQL", health.get("mysql") == "connected"),
            ("Zabbix", health.get("zabbix") == "connected"),
            ("Devices API", health.get("success", False)),
        ]
        
        health_text = "🏥 <b>Состояние системы:</b>\n\n"
        for name, status in components:
            emoji = "✅" if status else "❌"
            health_text += f"{emoji} {name}\n"
        
        await message.answer(health_text, parse_mode="HTML")
    except Exception as e:
        await message.answer(f"❌ Ошибка проверки: {str(e)}")


@router.message(Command("problems"))
async def cmd_problems(message: Message):
    """Проблемы Zabbix"""
    await message.answer("🔍 Получаю проблемы из Zabbix...")
    
    try:
        problems = await api_client.get_zabbix_problems()
        
        if not problems:
            await message.answer("✅ Активных проблем не обнаружено!")
            return
        
        problems_text = f"🚨 <b>Активные проблемы ({len(problems)}):</b>\n\n"
        
        severity_emoji = {
            "0": "ℹ️", "1": "📝", "2": "⚠️", 
            "3": "🔶", "4": "🔴", "5": "💀"
        }
        
        for p in problems[:10]:
            emoji = severity_emoji.get(str(p.get("severity", 0)), "❓")
            host = p.get("hosts", [{}])[0].get("name", "Unknown")
            problems_text += f"{emoji} <b>{host}</b>\n   {p.get('name', 'No description')}\n\n"
        
        if len(problems) > 10:
            problems_text += f"\n... и ещё {len(problems) - 10} проблем"
        
        await message.answer(problems_text, parse_mode="HTML")
    except Exception as e:
        await message.answer(f"❌ Ошибка: {str(e)}")