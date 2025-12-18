# Скрипт для массового добавления устройств в Zabbix
# Запуск: powershell -ExecutionPolicy Bypass -File populate-zabbix.ps1

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Массовое добавление устройств в Zabbix" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Проверка Node.js
try {
    $nodeVersion = node --version
    Write-Host "Node.js версия: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "Node.js не установлен!" -ForegroundColor Red
    Write-Host "Установите Node.js с https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

# Запуск скрипта
Write-Host ""
Write-Host "Запуск скрипта добавления устройств..." -ForegroundColor Yellow
Write-Host ""

node ".\scripts\populate-zabbix.cjs"

Write-Host ""
Write-Host "Готово!" -ForegroundColor Green
pause
