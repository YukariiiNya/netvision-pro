"""
Telegram бот техподдержки РЖД-Медицина
"""
import asyncio
import logging
from aiogram import Bot, Dispatcher, F, Router
from aiogram.types import Message, CallbackQuery, ReplyKeyboardMarkup, KeyboardButton, InlineKeyboardMarkup, InlineKeyboardButton
from aiogram.filters import Command, CommandStart, StateFilter
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.fsm.storage.memory import MemoryStorage
from aiogram.enums import ParseMode
from aiogram.client.default import DefaultBotProperties
from dotenv import load_dotenv
import os

load_dotenv()

# Настройки
BOT_TOKEN = os.getenv("BOT_TOKEN")
ADMIN_ID = int(os.getenv("ADMIN_ID", "0"))
SUPPORT_CHANNEL_ID = int(os.getenv("SUPPORT_CHANNEL_ID", "0"))

# Логирование
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# Состояния для создания заявки
class TicketStates(StatesGroup):
    waiting_topic = State()      # Ожидание темы
    waiting_problem = State()    # Ожидание описания проблемы
    waiting_contact = State()    # Ожидание контакта для связи

# Хранилище заявок
tickets = {}
ticket_counter = 0

router = Router()

# ============ Клавиатуры ============

def get_main_keyboard(is_admin: bool = False) -> ReplyKeyboardMarkup:
    """Главная клавиатура"""
    buttons = [[KeyboardButton(text="📝 Создать заявку")]]
    if is_admin:
        buttons.append([KeyboardButton(text="📋 Все заявки"), KeyboardButton(text="📊 Статистика")])
    buttons.append([KeyboardButton(text="❓ Помощь")])
    return ReplyKeyboardMarkup(keyboard=buttons, resize_keyboard=True)

def get_cancel_keyboard() -> ReplyKeyboardMarkup:
    """Клавиатура отмены"""
    return ReplyKeyboardMarkup(
        keyboard=[[KeyboardButton(text="❌ Отмена")]],
        resize_keyboard=True
    )

def get_topic_keyboard() -> ReplyKeyboardMarkup:
    """Клавиатура выбора темы"""
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="🖥 Проблема с оборудованием")],
            [KeyboardButton(text="🌐 Проблема с сетью")],
            [KeyboardButton(text="💻 Проблема с ПО")],
            [KeyboardButton(text="🔐 Проблема с доступом")],
            [KeyboardButton(text="📦 Другое")],
            [KeyboardButton(text="❌ Отмена")]
        ],
        resize_keyboard=True
    )

# ============ Обработчики ============

@router.message(CommandStart())
async def cmd_start(message: Message, state: FSMContext):
    """Команда /start"""
    await state.clear()
    user_id = message.from_user.id
    is_admin = user_id == ADMIN_ID
    
    role = "👨‍💼 Администратор" if is_admin else "👤 Пользователь"
    
    welcome_text = f"""
🏥 <b>РЖД-Медицина | Техподдержка</b>

Добро пожаловать, {message.from_user.first_name}!

Ваша роль: {role}
Ваш ID: <code>{user_id}</code>

{"Вы можете создавать заявки и просматривать все обращения." if is_admin else "Вы можете создать заявку в техподдержку."}

Нажмите <b>«📝 Создать заявку»</b> для обращения.
"""
    await message.answer(welcome_text, reply_markup=get_main_keyboard(is_admin), parse_mode=ParseMode.HTML)


@router.message(F.text == "❌ Отмена")
async def cancel_action(message: Message, state: FSMContext):
    """Отмена действия"""
    await state.clear()
    is_admin = message.from_user.id == ADMIN_ID
    await message.answer("❌ Действие отменено", reply_markup=get_main_keyboard(is_admin))


@router.message(F.text == "📝 Создать заявку")
async def start_ticket(message: Message, state: FSMContext):
    """Начало создания заявки"""
    await state.set_state(TicketStates.waiting_topic)
    await message.answer(
        "📝 <b>Создание заявки</b>\n\n"
        "Шаг 1/3: Выберите тему обращения:",
        reply_markup=get_topic_keyboard(),
        parse_mode=ParseMode.HTML
    )


@router.message(TicketStates.waiting_topic)
async def process_topic(message: Message, state: FSMContext):
    """Обработка темы"""
    if message.text == "❌ Отмена":
        await cancel_action(message, state)
        return
    
    await state.update_data(topic=message.text)
    await state.set_state(TicketStates.waiting_problem)
    await message.answer(
        "📝 <b>Создание заявки</b>\n\n"
        f"Тема: {message.text}\n\n"
        "Шаг 2/3: Опишите вашу проблему подробно:",
        reply_markup=get_cancel_keyboard(),
        parse_mode=ParseMode.HTML
    )


@router.message(TicketStates.waiting_problem)
async def process_problem(message: Message, state: FSMContext):
    """Обработка описания проблемы"""
    if message.text == "❌ Отмена":
        await cancel_action(message, state)
        return
    
    await state.update_data(problem=message.text)
    await state.set_state(TicketStates.waiting_contact)
    await message.answer(
        "📝 <b>Создание заявки</b>\n\n"
        "Шаг 3/3: Укажите ваше имя и контакт для связи\n"
        "(например: Иван Петров, каб. 205 или +7-999-123-45-67):",
        reply_markup=get_cancel_keyboard(),
        parse_mode=ParseMode.HTML
    )


@router.message(TicketStates.waiting_contact)
async def process_contact(message: Message, state: FSMContext, bot: Bot):
    """Обработка контакта и создание заявки"""
    global ticket_counter
    
    if message.text == "❌ Отмена":
        await cancel_action(message, state)
        return
    
    data = await state.get_data()
    ticket_counter += 1
    ticket_id = ticket_counter
    
    # Сохраняем заявку
    tickets[ticket_id] = {
        "id": ticket_id,
        "user_id": message.from_user.id,
        "username": message.from_user.username or "Нет username",
        "topic": data["topic"],
        "problem": data["problem"],
        "contact": message.text,
        "status": "new"
    }
    
    await state.clear()
    is_admin = message.from_user.id == ADMIN_ID
    
    # Сообщение пользователю
    await message.answer(
        f"✅ <b>Заявка #{ticket_id} создана!</b>\n\n"
        f"📌 Тема: {data['topic']}\n"
        f"📝 Проблема: {data['problem'][:100]}{'...' if len(data['problem']) > 100 else ''}\n"
        f"👤 Контакт: {message.text}\n\n"
        "Ожидайте ответа от техподдержки.",
        reply_markup=get_main_keyboard(is_admin),
        parse_mode=ParseMode.HTML
    )
    
    # Отправка в канал поддержки
    if SUPPORT_CHANNEL_ID:
        channel_text = f"""
🆕 <b>Новая заявка #{ticket_id}</b>

📌 <b>Тема:</b> {data['topic']}

📝 <b>Проблема:</b>
{data['problem']}

👤 <b>Контакт:</b> {message.text}

📱 <b>От:</b> @{message.from_user.username or 'Нет username'} (ID: {message.from_user.id})
"""
        try:
            await bot.send_message(SUPPORT_CHANNEL_ID, channel_text, parse_mode=ParseMode.HTML)
        except Exception as e:
            logger.error(f"Ошибка отправки в канал: {e}")


@router.message(F.text == "📋 Все заявки")
async def show_all_tickets(message: Message):
    """Показать все заявки (только для админа)"""
    if message.from_user.id != ADMIN_ID:
        await message.answer("⛔ У вас нет доступа к этой функции")
        return
    
    if not tickets:
        await message.answer("📭 Заявок пока нет")
        return
    
    text = "📋 <b>Все заявки:</b>\n\n"
    for tid, t in tickets.items():
        status_emoji = "🆕" if t["status"] == "new" else "✅"
        text += f"{status_emoji} <b>#{tid}</b> - {t['topic'][:30]}\n"
        text += f"   👤 {t['contact'][:20]}\n\n"
    
    await message.answer(text, parse_mode=ParseMode.HTML)


@router.message(F.text == "📊 Статистика")
async def show_stats(message: Message):
    """Статистика (только для админа)"""
    if message.from_user.id != ADMIN_ID:
        await message.answer("⛔ У вас нет доступа к этой функции")
        return
    
    total = len(tickets)
    new_count = len([t for t in tickets.values() if t["status"] == "new"])
    
    await message.answer(
        f"📊 <b>Статистика</b>\n\n"
        f"📝 Всего заявок: {total}\n"
        f"🆕 Новых: {new_count}\n"
        f"✅ Обработано: {total - new_count}",
        parse_mode=ParseMode.HTML
    )


@router.message(F.text == "❓ Помощь")
async def show_help(message: Message):
    """Помощь"""
    is_admin = message.from_user.id == ADMIN_ID
    
    help_text = """
❓ <b>Справка</b>

<b>Как создать заявку:</b>
1. Нажмите «📝 Создать заявку»
2. Выберите тему обращения
3. Опишите проблему
4. Укажите контакт для связи

После создания заявки она будет отправлена в техподдержку.
"""
    if is_admin:
        help_text += """
<b>Команды администратора:</b>
• 📋 Все заявки - список всех обращений
• 📊 Статистика - статистика заявок
"""
    
    await message.answer(help_text, parse_mode=ParseMode.HTML)


# ============ Запуск ============

async def main():
    if not BOT_TOKEN:
        logger.error("❌ BOT_TOKEN не установлен!")
        return
    
    bot = Bot(token=BOT_TOKEN, default=DefaultBotProperties(parse_mode=ParseMode.HTML))
    dp = Dispatcher(storage=MemoryStorage())
    dp.include_router(router)
    
    logger.info("=" * 40)
    logger.info("🏥 РЖД-Медицина | Бот техподдержки")
    logger.info("=" * 40)
    
    try:
        bot_info = await bot.get_me()
        logger.info(f"✅ Бот запущен: @{bot_info.username}")
        logger.info(f"👨‍💼 Admin ID: {ADMIN_ID}")
        logger.info(f"📢 Channel ID: {SUPPORT_CHANNEL_ID}")
        await dp.start_polling(bot)
    except Exception as e:
        logger.error(f"❌ Ошибка: {e}")
    finally:
        await bot.session.close()


if __name__ == "__main__":
    asyncio.run(main())