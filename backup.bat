@echo off
echo ========================================
echo Резервное копирование NetVision Pro
echo ========================================
echo.

set BACKUP_DIR=backups\%date:~-4,4%%date:~-7,2%%date:~-10,2%_%time:~0,2%%time:~3,2%%time:~6,2%
set BACKUP_DIR=%BACKUP_DIR: =0%

echo Создание директории: %BACKUP_DIR%
mkdir "%BACKUP_DIR%" 2>nul

echo.
echo [1/4] Резервное копирование базы данных MySQL...
docker exec netvision-mysql mysqldump -uroot -proot_password --all-databases > "%BACKUP_DIR%\mysql_backup.sql"

echo [2/4] Резервное копирование LDAP...
docker exec netvision-ldap slapcat > "%BACKUP_DIR%\ldap_backup.ldif"

echo [3/4] Резервное копирование конфигурации...
xcopy /E /I /Y "netvision-pro (1)\data" "%BACKUP_DIR%\data"
xcopy /E /I /Y "netvision-pro (1)\.env*" "%BACKUP_DIR%\"

echo [4/4] Создание архива...
powershell Compress-Archive -Path "%BACKUP_DIR%\*" -DestinationPath "%BACKUP_DIR%.zip" -Force

echo.
echo ========================================
echo Резервная копия создана: %BACKUP_DIR%.zip
echo ========================================
echo.

pause
