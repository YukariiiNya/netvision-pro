@echo off
echo ========================================
echo Тестирование LDAP аутентификации
echo ========================================
echo.

echo [1/3] Проверка здоровья LDAP...
curl -s http://localhost:3003/api/ldap/health
echo.
echo.

echo [2/3] Получение списка пользователей...
curl -s http://localhost:3003/api/ldap/users
echo.
echo.

echo [3/3] Тестирование аутентификации (admin)...
curl -s -X POST http://localhost:3003/api/auth/ldap -H "Content-Type: application/json" -d "{\"username\":\"ipetrov\",\"password\":\"admin123\"}"
echo.
echo.

echo ========================================
echo Тест завершен
echo ========================================
echo.

pause
