@echo off
chcp 65001 >nul
echo ========================================
echo Пересоздание базы данных Zabbix
echo ========================================
echo.

echo [1/5] Остановка Zabbix Server...
docker stop netvision-zabbix-server
if %errorlevel% neq 0 (
    echo Ошибка при остановке Zabbix Server
    pause
    exit /b 1
)
echo ✓ Zabbix Server остановлен
echo.

echo [2/5] Удаление старой базы данных...
docker exec netvision-mysql mysql -uroot -proot_password -e "DROP DATABASE IF EXISTS zabbix;"
if %errorlevel% neq 0 (
    echo Ошибка при удалении базы данных
    pause
    exit /b 1
)
echo ✓ База данных удалена
echo.

echo [3/5] Создание новой базы данных...
docker exec netvision-mysql mysql -uroot -proot_password -e "CREATE DATABASE zabbix CHARACTER SET utf8mb4 COLLATE utf8mb4_bin;"
if %errorlevel% neq 0 (
    echo Ошибка при создании базы данных
    pause
    exit /b 1
)
echo ✓ База данных создана
echo.

echo [4/5] Предоставление прав пользователю zabbix...
docker exec netvision-mysql mysql -uroot -proot_password -e "GRANT ALL PRIVILEGES ON zabbix.* TO 'zabbix'@'%%' IDENTIFIED BY 'zabbix_password';"
docker exec netvision-mysql mysql -uroot -proot_password -e "FLUSH PRIVILEGES;"
if %errorlevel% neq 0 (
    echo Ошибка при настройке прав доступа
    pause
    exit /b 1
)
echo ✓ Права доступа настроены
echo.

echo [5/5] Запуск Zabbix Server (схема БД будет создана автоматически)...
docker start netvision-zabbix-server
if %errorlevel% neq 0 (
    echo Ошибка при запуске Zabbix Server
    pause
    exit /b 1
)
echo ✓ Zabbix Server запущен
echo.

echo ========================================
echo Ожидание инициализации Zabbix...
echo Это может занять 1-2 минуты
echo ========================================
timeout /t 60 /nobreak >nul

echo.
echo ========================================
echo База данных успешно пересоздана!
echo ========================================
echo.
echo Zabbix доступен по адресу: http://localhost:8080
echo Логин: Admin
echo Пароль: zabbix
echo.
echo Проверка логов Zabbix Server:
docker logs --tail 50 netvision-zabbix-server
echo.
pause
