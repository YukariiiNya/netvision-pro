@echo off
echo ========================================
echo   РЖД-Медицина | Telegram Bot
echo ========================================
echo.

cd telegram-bot

if not exist ".env" (
    echo [!] Файл .env не найден!
    echo.
    echo Создайте файл telegram-bot\.env с содержимым:
    echo BOT_TOKEN=ваш_токен_от_BotFather
    echo ADMIN_IDS=ваш_telegram_id
    echo.
    echo Получить токен: @BotFather в Telegram
    echo Узнать свой ID: @userinfobot в Telegram
    echo.
    pause
    exit /b 1
)

echo [*] Установка зависимостей...
pip install -r requirements.txt

echo.
echo [*] Запуск бота...
python bot.py

pause