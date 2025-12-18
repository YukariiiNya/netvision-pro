@echo off
setlocal enabledelayedexpansion

echo ========================================
echo Конфигуратор сети NetVision Pro
echo ========================================
echo.

echo Текущая конфигурация будет обновлена для работы в вашей локальной сети.
echo.

REM Получение текущего IP адреса
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4"') do (
    set CURRENT_IP=%%a
    set CURRENT_IP=!CURRENT_IP:~1!
    goto :found_ip
)
:found_ip

echo Обнаружен IP адрес: %CURRENT_IP%
echo.

REM Извлечение подсети
for /f "tokens=1,2,3 delims=." %%a in ("%CURRENT_IP%") do (
    set SUBNET=%%a.%%b.%%c
)

echo Предполагаемая подсеть: %SUBNET%.0/24
echo.

set /p USE_SUBNET="Использовать эту подсеть? (Y/N): "
if /i "%USE_SUBNET%"=="N" (
    set /p SUBNET="Введите подсеть (например, 192.168.1): "
)

echo.
echo ========================================
echo Настройка портов и адресов
echo ========================================
echo.

set /p APP_PORT="Порт приложения [по умолчанию 3002]: "
if "%APP_PORT%"=="" set APP_PORT=3002

set /p ZABBIX_PORT="Порт Zabbix Web [по умолчанию 8080]: "
if "%ZABBIX_PORT%"=="" set ZABBIX_PORT=8080

set /p MYSQL_PORT="Порт MySQL [по умолчанию 3306]: "
if "%MYSQL_PORT%"=="" set MYSQL_PORT=3306

echo.
echo ========================================
echo Применение конфигурации
echo ========================================
echo.

REM Создание .env файла
(
echo # Конфигурация сети NetVision Pro
echo # Сгенерировано: %date% %time%
echo.
echo # Сеть
echo SUBNET=%SUBNET%
echo.
echo # Порты
echo APP_PORT=%APP_PORT%
echo ZABBIX_WEB_PORT=%ZABBIX_PORT%
echo MYSQL_PORT=%MYSQL_PORT%
echo.
echo # Zabbix
echo ZABBIX_URL=http://localhost:%ZABBIX_PORT%/api_jsonrpc.php
echo ZABBIX_USER=Admin
echo ZABBIX_PASSWORD=zabbix
echo.
echo # MySQL
echo MYSQL_HOST=localhost
echo MYSQL_PORT=%MYSQL_PORT%
echo MYSQL_DATABASE=zabbix
echo MYSQL_USER=zabbix
echo MYSQL_PASSWORD=zabbix_password
echo MYSQL_ROOT_PASSWORD=root_password
echo.
echo # LDAP
echo LDAP_URL=ldap://localhost:389
echo LDAP_BIND_DN=cn=admin,dc=netvision,dc=local
echo LDAP_BIND_PASSWORD=admin_password
echo LDAP_BASE_DN=dc=netvision,dc=local
) > "netvision-pro (1)\.env.local"

echo ✅ Конфигурация сохранена в .env.local
echo.

echo ========================================
echo Создание инструкции для доступа
echo ========================================
echo.

(
echo ╔════════════════════════════════════════════════════════╗
echo ║        NetVision Pro - Информация о доступе            ║
echo ╚════════════════════════════════════════════════════════╝
echo.
echo 🌐 Доступ к приложению:
echo    http://%CURRENT_IP%:%APP_PORT%
echo    http://localhost:%APP_PORT%
echo.
echo 📊 Zabbix Web Interface:
echo    http://%CURRENT_IP%:%ZABBIX_PORT%
echo    http://localhost:%ZABBIX_PORT%
echo    Логин: Admin
echo    Пароль: zabbix
echo.
echo 🗄️ phpMyAdmin:
echo    http://%CURRENT_IP%:8081
echo    http://localhost:8081
echo.
echo 👥 LDAP Admin:
echo    http://%CURRENT_IP%:8090
echo    http://localhost:8090
echo.
echo ════════════════════════════════════════════════════════
echo.
echo 📝 Учетные данные по умолчанию:
echo.
echo    Администратор:
echo    Логин: admin
echo    Пароль: admin123
echo.
echo    Оператор:
echo    Логин: operator
echo    Пароль: operator123
echo.
echo ════════════════════════════════════════════════════════
echo.
echo 💡 Для доступа с других компьютеров в сети используйте:
echo    http://%CURRENT_IP%:%APP_PORT%
echo.
echo 🔒 Не забудьте изменить пароли после первого входа!
echo.
) > "netvision-pro (1)\ACCESS_INFO.txt"

type "netvision-pro (1)\ACCESS_INFO.txt"

echo.
echo ✅ Информация о доступе сохранена в ACCESS_INFO.txt
echo.

set /p RESTART="Перезапустить контейнеры с новой конфигурацией? (Y/N): "
if /i "%RESTART%"=="Y" (
    echo.
    echo Перезапуск контейнеров...
    cd "netvision-pro (1)"
    docker-compose down
    docker-compose up -d
    echo.
    echo ✅ Контейнеры перезапущены
)

echo.
echo ========================================
echo Конфигурация завершена!
echo ========================================
echo.

pause
