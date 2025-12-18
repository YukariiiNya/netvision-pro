@echo off
echo ========================================
echo Восстановление NetVision Pro
echo ========================================
echo.

set /p BACKUP_FILE="Введите путь к файлу резервной копии (.zip): "

if not exist "%BACKUP_FILE%" (
    echo Ошибка: Файл не найден!
    pause
    exit /b 1
)

echo.
echo ВНИМАНИЕ: Все текущие данные будут заменены!
set /p CONFIRM="Продолжить? (yes/no): "

if /i not "%CONFIRM%"=="yes" (
    echo Отменено пользователем.
    pause
    exit /b 0
)

echo.
echo Распаковка архива...
set TEMP_DIR=temp_restore_%random%
mkdir "%TEMP_DIR%"
powershell Expand-Archive -Path "%BACKUP_FILE%" -DestinationPath "%TEMP_DIR%" -Force

echo.
echo [1/3] Восстановление базы данных...
docker exec -i netvision-mysql mysql -uroot -proot_password < "%TEMP_DIR%\mysql_backup.sql"

echo [2/3] Восстановление LDAP...
docker exec -i netvision-ldap slapadd -c < "%TEMP_DIR%\ldap_backup.ldif"

echo [3/3] Восстановление конфигурации...
xcopy /E /I /Y "%TEMP_DIR%\data" "netvision-pro (1)\data"

echo.
echo Очистка временных файлов...
rmdir /S /Q "%TEMP_DIR%"

echo.
echo Перезапуск контейнеров...
cd "netvision-pro (1)"
docker-compose restart

echo.
echo ========================================
echo Восстановление завершено!
echo ========================================
echo.

pause
