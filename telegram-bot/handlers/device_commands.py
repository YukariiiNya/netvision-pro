"""
Команды для работы с устройствами
"""
from aiogram import Router, F
from aiogram.types import Message
from aiogram.filters import Command
from keyboards import get_device_actions
from api_client import api_client

router = Router()


@router.message(Command("switches"))
async def cmd_switches(message: Message):
    """Список коммутаторов"""
    await show_devices_by_type(message, "switch", "🔌 Коммутаторы")


@router.message(Command("routers"))
async def cmd_routers(message: Message):
    """Список маршрутизаторов"""
    await show_devices_by_type(message, "router", "🌐 Маршрутизаторы")


@router.message(Command("servers"))
async def cmd_servers(message: Message):
    """Список серверов"""
    await show_devices_by_type(message, "server", "🖥 Серверы")


@router.message(Command("printers"))
async def cmd_printers(message: Message):
    """Список принтеров"""
    await show_devices_by_type(message, "printer", "🖨 Принтеры")


@router.message(Command("computers"))
async def cmd_computers(message: Message):
    """Список компьютеров"""
    await show_devices_by_type(message, "computer", "💻 Компьютеры")


async def show_devices_by_type(message: Message, device_type: str, title: str):
    """Показать устройства по типу"""
    await message.answer(f"⏳ Загружаю {title.lower()}...")
    
    try:
        devices = await api_client.get_devices(device_type)
        
        if not devices:
            await message.answer(f"{title}\n\n📭 Устройства не найдены")
            return
        
        text = f"<b>{title}</b>\n"
        text += f"Найдено: {len(devices)} шт.\n\n"
        
        for d in devices[:20]:
            status_emoji = "✅" if d.get("status") == "active" else "❌"
            text += f"{status_emoji} <b>{d.get('device_name', d.get('hostname', 'Unknown'))}</b>\n"
            text += f"   IP: {d.get('ip_address', 'N/A')}\n"
            text += f"   Подробнее: /device_{d.get('id')}\n\n"
        
        if len(devices) > 20:
            text += f"\n... и ещё {len(devices) - 20} устройств"
        
        await message.answer(text, parse_mode="HTML")
    except Exception as e:
        await message.answer(f"❌ Ошибка: {str(e)}")


@router.message(F.text.regexp(r"^/device_(\d+)$"))
async def cmd_device_detail(message: Message):
    """Детали устройства"""
    device_id = int(message.text.split("_")[1])
    
    await message.answer("⏳ Загружаю информацию об устройстве...")
    
    try:
        device = await api_client.get_device(device_id)
        
        if not device:
            await message.answer("❌ Устройство не найдено")
            return
        
        status_emoji = "✅" if device.get("status") == "active" else "❌"
        
        type_names = {
            "switch": "🔌 Коммутатор",
            "router": "🌐 Маршрутизатор",
            "server": "🖥 Сервер",
            "printer": "🖨 Принтер",
            "computer": "💻 Компьютер"
        }
        
        device_type = type_names.get(device.get("device_type", ""), "📦 Устройство")
        
        text = f"""
{device_type}
<b>{device.get('device_name', device.get('hostname', 'Unknown'))}</b>

<b>Основная информация:</b>
• ID: {device.get('id')}
• Zabbix ID: {device.get('zabbix_hostid', 'N/A')}
• Hostname: {device.get('hostname', 'N/A')}
• IP адрес: {device.get('ip_address', 'N/A')}
• Порт: {device.get('port', 'N/A')}

<b>Статус:</b>
• Состояние: {status_emoji} {device.get('status', 'unknown').upper()}
• Доступность: {device.get('availability', 0)}%
• Zabbix статус: {device.get('zabbix_status', 'N/A')}

<b>Дополнительно:</b>
• Локация: {device.get('location', 'Не указана')}
• Инв. номер: {device.get('inventory_number', 'N/A')}
• Модель: {device.get('model', 'N/A')}

<b>Временные метки:</b>
• Создано: {device.get('created_at', 'N/A')[:10] if device.get('created_at') else 'N/A'}
• Обновлено: {device.get('updated_at', 'N/A')[:10] if device.get('updated_at') else 'N/A'}
• Синхронизировано: {device.get('synced_at', 'N/A')[:10] if device.get('synced_at') else 'N/A'}
"""
        await message.answer(text, reply_markup=get_device_actions(device_id), parse_mode="HTML")
    except Exception as e:
        await message.answer(f"❌ Ошибка: {str(e)}")