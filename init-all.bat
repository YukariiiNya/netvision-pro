@echo off
echo ╔════════════════════════════════════════════════════════╗
echo ║   Полная инициализация NetVision Pro                  ║
echo ╚════════════════════════════════════════════════════════╝
echo.

echo [Шаг 1/5] Проверка Docker...
docker --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Docker не установлен или не запущен!
    pause
    exit /b 1
)
echo ✅ Docker работает
echo.

echo [Шаг 2/5] Запуск контейнеров...
cd "netvision-pro (1)"
docker-compose up -d
cd ..
echo ✅ Контейнеры запущены
echo.

echo Ожидание запуска сервисов (30 секунд)...
timeout /t 30 /nobreak >nul
echo.

echo [Шаг 3/5] Инициализация LDAP...
docker exec -i netvision-ldap ldapsearch -x -b "dc=netvision,dc=local" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo Добавление пользователей в LDAP...
    powershell -Command "Get-Content 'netvision-pro (1)\data\ldap-init.ldif' | docker exec -i netvision-ldap ldapadd -x -D 'cn=admin,dc=netvision,dc=local' -w admin"
    echo ✅ LDAP инициализирован
) else (
    echo ✅ LDAP уже инициализирован
)
echo.

echo [Шаг 4/5] Инициализация базы данных устройств...
powershell -Command "Get-Content 'netvision-pro (1)\data\init-devices-table.sql' | docker exec -i netvision-mysql mysql -uroot -proot_password zabbix 2>$null"
echo ✅ Таблицы устройств созданы
echo.

echo [Шаг 5/5] Проверка сервисов...
echo.
echo 🔍 Проверка LDAP API...
curl -s http://localhost:3003/api/ldap/health
echo.
echo.

echo 🔍 Проверка приложения...
curl -s -o nul -w "HTTP Status: %%{http_code}\n" http://localhost:3002
echo.

echo ╔════════════════════════════════════════════════════════╗
echo ║              Инициализация завершена!                  ║
echo ╚════════════════════════════════════════════════════════╝
echo.
echo 📋 Информация о доступе:
echo.
echo 🌐 Приложение:        http://localhost:3002
echo 📊 Zabbix Web:        http://localhost:8080
echo 🗄️  phpMyAdmin:        http://localhost:8081
echo 👥 LDAP Admin:        http://localhost:8090
echo.
echo 🔐 Учетные данные LDAP:
echo.
echo    Администратор:
echo    Логин: ipetrov
echo    Пароль: admin123
echo.
echo    Оператор:
echo    Логин: msidorova
echo    Пароль: operator123
echo.
echo    Наблюдатель:
echo    Логин: akozlov
echo    Пароль: viewer123
echo.
echo 💡 Для тестирования LDAP запустите: test-ldap.bat
echo 💡 Для тестирования Devices API: test-devices-api.bat
echo.
echo 📡 Devices API:       http://localhost:3004
echo    - Автоматическая синхронизация с Zabbix каждые 5 минут
echo    - Единая база данных устройств в MySQL
echo.

pause
