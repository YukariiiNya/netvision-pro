"""
Конфигурация Telegram бота РЖД-Медицина
"""
import os
from dotenv import load_dotenv

load_dotenv()

# Bot settings
BOT_TOKEN = os.getenv("BOT_TOKEN", "")

# API URLs
DEVICES_API_URL = os.getenv("DEVICES_API_URL", "http://localhost:3004")
ZABBIX_API_URL = os.getenv("ZABBIX_API_URL", "http://localhost:8080/api_jsonrpc.php")
LDAP_API_URL = os.getenv("LDAP_API_URL", "http://localhost:3003")

# Zabbix credentials
ZABBIX_USER = os.getenv("ZABBIX_USER", "Admin")
ZABBIX_PASSWORD = os.getenv("ZABBIX_PASSWORD", "zabbix")

# Authorized admins (Telegram user IDs)
ADMIN_IDS = [int(x) for x in os.getenv("ADMIN_IDS", "").split(",") if x.strip()]

# Alert notification chat
ALERT_CHAT_ID = os.getenv("ALERT_CHAT_ID", "")