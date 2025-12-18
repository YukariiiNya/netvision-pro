@echo off
echo ========================================
echo Проверка здоровья системы NetVision Pro
echo ========================================
echo.

echo [1/6] Проверка Docker...
docker --version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Docker не установлен или не запущен
    goto :error
) else (
    echo ✅ Docker работает
)

echo.
echo [2/6] Проверка контейнеров...
for %%c in (netvision-mysql netvision-zabbix-server netvision-zabbix-web netvision-ldap netvision-app) do (
    docker ps --filter "name=%%c" --filter "status=running" | find "%%c" >nul
    if !ERRORLEVEL! NEQ 0 (
        echo ❌ Контейнер %%c не запущен
    ) else (
        echo ✅ Контейнер %%c работает
    )
)

echo.
echo [3/6] Проверка портов...
netstat -an | find ":3002" | find "LISTENING" >nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Порт 3002 (приложение) не доступен
) else (
    echo ✅ Порт 3002 доступен
)

netstat -an | find ":8080" | find "LISTENING" >nul
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Порт 8080 (Zabbix) не доступен
) else (
    echo ✅ Порт 8080 доступен
)

echo.
echo [4/6] Проверка базы данных...
docker exec netvision-mysql mysqladmin -uroot -proot_password ping >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ MySQL не отвечает
) else (
    echo ✅ MySQL работает
)

echo.
echo [5/6] Проверка LDAP...
docker exec netvision-ldap ldapsearch -x -b "dc=netvision,dc=local" >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ LDAP не отвечает
) else (
    echo ✅ LDAP работает
)

echo.
echo [6/6] Проверка использования ресурсов...
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}"

echo.
echo ========================================
echo Проверка завершена
echo ========================================
echo.

goto :end

:error
echo.
echo ========================================
echo Обнаружены критические ошибки!
echo ========================================
echo.

:end
pause
