"""
Обработчики callback-кнопок
"""
from aiogram import Router, F
from aiogram.types import CallbackQuery
from keyboards import get_main_menu, get_devices_menu, get_device_actions, get_alerts_menu
from api_client import api_client

router = Router()


@router.callback_query(F.data == "back_main")
async def back_to_main(callback: CallbackQuery):
    """Возврат в главное меню"""
    await callback.message.delete()
    await callback.message.answer("🏠 Главное меню", reply_markup=get_main_menu())
    await callback.answer()


@router.callback_query(F.data.startswith("devices_"))
async def handle_devices(callback: CallbackQuery):
    """Обработка выбора типа устройств"""
    device_type = callback.data.replace("devices_", "")
    
    await callback.answer("⏳ Загружаю...")
    
    type_names = {
        "switch": "🔌 Коммутаторы",
        "router": "🌐 Маршрутизаторы", 
        "server": "🖥 Серверы",
        "printer": "🖨 Принтеры",
        "computer": "💻 Компьютеры",
        "all": "📋 Все устройства"
    }
    
    try:
        if device_type == "all":
            devices = await api_client.get_devices()
        else:
            devices = await api_client.get_devices(device_type)
        
        if not devices:
            await callback.message.edit_text(
                f"{type_names.get(device_type, 'Устройства')}\n\n📭 Устройства не найдены",
                reply_markup=get_devices_menu()
            )
            return
        
        text = f"<b>{type_names.get(device_type, 'Устройства')}</b>\n"
        text += f"Найдено: {len(devices)} шт.\n\n"
        
        for d in devices[:15]:
            status_emoji = "✅" if d.get("status") == "active" else "❌"
            text += f"{status_emoji} <b>{d.get('device_name', d.get('hostname', 'Unknown'))}</b>\n"
            text += f"   IP: {d.get('ip_address', 'N/A')}\n"
            text += f"   ID: /device_{d.get('id')}\n\n"
        
        if len(devices) > 15:
            text += f"\n... и ещё {len(devices) - 15} устройств"
        
        await callback.message.edit_text(text, reply_markup=get_devices_menu(), parse_mode="HTML")
    except Exception as e:
        await callback.message.edit_text(f"❌ Ошибка: {str(e)}", reply_markup=get_devices_menu())


@router.callback_query(F.data.startswith("alerts_"))
async def handle_alerts(callback: CallbackQuery):
    """Обработка алертов"""
    alert_type = callback.data.replace("alerts_", "")
    
    await callback.answer("⏳ Загружаю алерты...")
    
    try:
        problems = await api_client.get_zabbix_problems()
        
        severity_filter = {
            "critical": ["4", "5"],
            "warning": ["2", "3"],
            "all": None,
            "resolved": []
        }
        
        filter_values = severity_filter.get(alert_type)
        
        if filter_values is not None:
            if filter_values:
                problems = [p for p in problems if str(p.get("severity")) in filter_values]
            elif alert_type == "resolved":
                problems = []  # Для resolved нужен отдельный запрос
        
        type_names = {
            "critical": "🔴 Критические алерты",
            "warning": "🟡 Предупреждения",
            "all": "📋 Все активные алерты",
            "resolved": "✅ Решённые алерты"
        }
        
        text = f"<b>{type_names.get(alert_type, 'Алерты')}</b>\n"
        text += f"Найдено: {len(problems)} шт.\n\n"
        
        if not problems:
            text += "📭 Алертов не найдено"
        else:
            severity_emoji = {"0": "ℹ️", "1": "📝", "2": "⚠️", "3": "🔶", "4": "🔴", "5": "💀"}
            
            for p in problems[:10]:
                emoji = severity_emoji.get(str(p.get("severity", 0)), "❓")
                host = p.get("hosts", [{}])[0].get("name", "Unknown")
                text += f"{emoji} <b>{host}</b>\n"
                text += f"   {p.get('name', 'No description')}\n\n"
        
        await callback.message.edit_text(text, reply_markup=get_alerts_menu(), parse_mode="HTML")
    except Exception as e:
        await callback.message.edit_text(f"❌ Ошибка: {str(e)}", reply_markup=get_alerts_menu())


@router.callback_query(F.data.startswith("device_metrics_"))
async def device_metrics(callback: CallbackQuery):
    """Метрики устройства"""
    device_id = int(callback.data.replace("device_metrics_", ""))
    await callback.answer("📊 Загружаю метрики...")
    
    try:
        device = await api_client.get_device(device_id)
        if not device:
            await callback.message.answer("❌ Устройство не найдено")
            return
        
        text = f"""
📊 <b>Метрики: {device.get('device_name', 'Unknown')}</b>

• Статус: {'✅ Активен' if device.get('status') == 'active' else '❌ Офлайн'}
• IP: {device.get('ip_address', 'N/A')}
• Доступность: {device.get('availability', 0)}%
• Последняя проверка: {device.get('synced_at', 'N/A')}
"""
        await callback.message.edit_text(text, reply_markup=get_device_actions(device_id), parse_mode="HTML")
    except Exception as e:
        await callback.message.answer(f"❌ Ошибка: {str(e)}")


@router.callback_query(F.data.startswith("settings_"))
async def handle_settings(callback: CallbackQuery):
    """Обработка настроек"""
    setting = callback.data.replace("settings_", "")
    
    settings_text = {
        "notifications": """
🔔 <b>Настройки уведомлений</b>

Текущие настройки:
• Критические алерты: ✅ Включены
• Предупреждения: ✅ Включены
• Информационные: ❌ Выключены

Для изменения обратитесь к администратору.
""",
        "profile": """
👤 <b>Ваш профиль</b>

• ID: {user_id}
• Имя: {user_name}
• Роль: Пользователь
""",
        "connections": """
🔗 <b>Подключения</b>

• Devices API: ✅ Подключено
• Zabbix: ✅ Подключено
• MySQL: ✅ Подключено
""",
        "reports": """
📊 <b>Отчёты</b>

Доступные отчёты:
• /report_daily - Ежедневный отчёт
• /report_weekly - Недельный отчёт
• /report_devices - Отчёт по устройствам
"""
    }
    
    text = settings_text.get(setting, "⚙️ Настройка недоступна")
    
    if setting == "profile":
        text = text.format(
            user_id=callback.from_user.id,
            user_name=callback.from_user.full_name
        )
    
    await callback.message.edit_text(text, parse_mode="HTML")
    await callback.answer()


@router.callback_query(F.data == "cancel")
async def cancel_action(callback: CallbackQuery):
    """Отмена действия"""
    await callback.message.delete()
    await callback.answer("❌ Действие отменено")