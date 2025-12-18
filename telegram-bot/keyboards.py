"""
Клавиатуры для Telegram бота
"""
from aiogram.types import InlineKeyboardMarkup, InlineKeyboardButton, ReplyKeyboardMarkup, KeyboardButton
from aiogram.utils.keyboard import InlineKeyboardBuilder, ReplyKeyboardBuilder


def get_main_menu() -> ReplyKeyboardMarkup:
    """Главное меню"""
    builder = ReplyKeyboardBuilder()
    builder.row(
        KeyboardButton(text="📊 Статус системы"),
        KeyboardButton(text="🖥 Устройства")
    )
    builder.row(
        KeyboardButton(text="🚨 Алерты"),
        KeyboardButton(text="📈 Статистика")
    )
    builder.row(
        KeyboardButton(text="🔄 Синхронизация"),
        KeyboardButton(text="⚙️ Настройки")
    )
    builder.row(KeyboardButton(text="❓ Помощь"))
    return builder.as_markup(resize_keyboard=True)


def get_devices_menu() -> InlineKeyboardMarkup:
    """Меню устройств"""
    builder = InlineKeyboardBuilder()
    builder.row(
        InlineKeyboardButton(text="🔌 Коммутаторы", callback_data="devices_switch"),
        InlineKeyboardButton(text="🌐 Маршрутизаторы", callback_data="devices_router")
    )
    builder.row(
        InlineKeyboardButton(text="🖥 Серверы", callback_data="devices_server"),
        InlineKeyboardButton(text="🖨 Принтеры", callback_data="devices_printer")
    )
    builder.row(
        InlineKeyboardButton(text="💻 Компьютеры", callback_data="devices_computer"),
        InlineKeyboardButton(text="📋 Все устройства", callback_data="devices_all")
    )
    builder.row(InlineKeyboardButton(text="🔙 Назад", callback_data="back_main"))
    return builder.as_markup()


def get_device_actions(device_id: int) -> InlineKeyboardMarkup:
    """Действия с устройством"""
    builder = InlineKeyboardBuilder()
    builder.row(
        InlineKeyboardButton(text="📊 Метрики", callback_data=f"device_metrics_{device_id}"),
        InlineKeyboardButton(text="📜 История", callback_data=f"device_history_{device_id}")
    )
    builder.row(
        InlineKeyboardButton(text="🔔 Алерты", callback_data=f"device_alerts_{device_id}"),
        InlineKeyboardButton(text="⚙️ Настройки", callback_data=f"device_settings_{device_id}")
    )
    builder.row(InlineKeyboardButton(text="🔙 К списку", callback_data="devices_all"))
    return builder.as_markup()


def get_alerts_menu() -> InlineKeyboardMarkup:
    """Меню алертов"""
    builder = InlineKeyboardBuilder()
    builder.row(
        InlineKeyboardButton(text="🔴 Критические", callback_data="alerts_critical"),
        InlineKeyboardButton(text="🟡 Предупреждения", callback_data="alerts_warning")
    )
    builder.row(
        InlineKeyboardButton(text="📋 Все активные", callback_data="alerts_all"),
        InlineKeyboardButton(text="✅ Решённые", callback_data="alerts_resolved")
    )
    builder.row(InlineKeyboardButton(text="🔙 Назад", callback_data="back_main"))
    return builder.as_markup()


def get_settings_menu() -> InlineKeyboardMarkup:
    """Меню настроек"""
    builder = InlineKeyboardBuilder()
    builder.row(
        InlineKeyboardButton(text="🔔 Уведомления", callback_data="settings_notifications"),
        InlineKeyboardButton(text="👤 Профиль", callback_data="settings_profile")
    )
    builder.row(
        InlineKeyboardButton(text="🔗 Подключения", callback_data="settings_connections"),
        InlineKeyboardButton(text="📊 Отчёты", callback_data="settings_reports")
    )
    builder.row(InlineKeyboardButton(text="🔙 Назад", callback_data="back_main"))
    return builder.as_markup()


def get_confirm_keyboard(action: str) -> InlineKeyboardMarkup:
    """Клавиатура подтверждения"""
    builder = InlineKeyboardBuilder()
    builder.row(
        InlineKeyboardButton(text="✅ Да", callback_data=f"confirm_{action}"),
        InlineKeyboardButton(text="❌ Нет", callback_data="cancel")
    )
    return builder.as_markup()