@echo off
REM Script to setup test LDAP users and groups for NetVision Pro (Windows)

echo Setting up test LDAP data...

REM Wait for LDAP to be ready
echo Waiting for LDAP server to start...
timeout /t 5 /nobreak >nul

REM Create LDIF file with test data
(
echo # Create organizational units
echo dn: ou=users,dc=test,dc=local
echo objectClass: organizationalUnit
echo ou: users
echo.
echo dn: ou=groups,dc=test,dc=local
echo objectClass: organizationalUnit
echo ou: groups
echo.
echo # Create admin group
echo dn: cn=admins,ou=groups,dc=test,dc=local
echo objectClass: groupOfNames
echo cn: admins
echo member: uid=admin,ou=users,dc=test,dc=local
echo.
echo # Create users group
echo dn: cn=users,ou=groups,dc=test,dc=local
echo objectClass: groupOfNames
echo cn: users
echo member: uid=user1,ou=users,dc=test,dc=local
echo member: uid=user2,ou=users,dc=test,dc=local
echo.
echo # Create test admin user
echo dn: uid=admin,ou=users,dc=test,dc=local
echo objectClass: inetOrgPerson
echo objectClass: posixAccount
echo objectClass: shadowAccount
echo uid: admin
echo cn: Admin User
echo sn: User
echo givenName: Admin
echo mail: admin@test.local
echo userPassword: admin123
echo uidNumber: 10001
echo gidNumber: 10001
echo homeDirectory: /home/admin
echo loginShell: /bin/bash
echo memberOf: cn=admins,ou=groups,dc=test,dc=local
echo.
echo # Create test regular user 1
echo dn: uid=user1,ou=users,dc=test,dc=local
echo objectClass: inetOrgPerson
echo objectClass: posixAccount
echo objectClass: shadowAccount
echo uid: user1
echo cn: Test User One
echo sn: One
echo givenName: Test User
echo mail: user1@test.local
echo userPassword: password123
echo uidNumber: 10002
echo gidNumber: 10002
echo homeDirectory: /home/user1
echo loginShell: /bin/bash
echo memberOf: cn=users,ou=groups,dc=test,dc=local
echo.
echo # Create test regular user 2
echo dn: uid=user2,ou=users,dc=test,dc=local
echo objectClass: inetOrgPerson
echo objectClass: posixAccount
echo objectClass: shadowAccount
echo uid: user2
echo cn: Test User Two
echo sn: Two
echo givenName: Test User
echo mail: user2@test.local
echo userPassword: password456
echo uidNumber: 10003
echo gidNumber: 10003
echo homeDirectory: /home/user2
echo loginShell: /bin/bash
echo memberOf: cn=users,ou=groups,dc=test,dc=local
) > netvision-test-data.ldif

REM Copy LDIF to container and import
echo Importing test data into LDAP...
docker cp netvision-test-data.ldif netvision-ldap:/tmp/netvision-test-data.ldif
docker exec netvision-ldap ldapadd -x -D "cn=admin,dc=test,dc=local" -w admin -f /tmp/netvision-test-data.ldif 2>nul

if %errorlevel% equ 0 (
    echo.
    echo ========================================
    echo Test LDAP data imported successfully!
    echo ========================================
    echo.
    echo Test Credentials:
    echo ----------------------------------------
    echo Admin User:
    echo   Username: admin
    echo   Password: admin123
    echo   Role: admin
    echo.
    echo Regular User 1:
    echo   Username: user1
    echo   Password: password123
    echo   Role: user
    echo.
    echo Regular User 2:
    echo   Username: user2
    echo   Password: password456
    echo   Role: user
    echo ----------------------------------------
    echo.
    echo phpLDAPadmin: http://localhost:8090
    echo   Login DN: cn=admin,dc=test,dc=local
    echo   Password: admin
    echo.
    echo Update your .env.local:
    echo   VITE_LDAP_ENABLED=true
    echo   VITE_LDAP_URL=ldap://localhost:389
    echo   VITE_LDAP_BASE_DN=dc=test,dc=local
    echo   VITE_LDAP_USER_FILTER=^(uid={username}^)
    echo   VITE_LDAP_ADMIN_GROUP=cn=admins,ou=groups,dc=test,dc=local
    echo.
) else (
    echo Failed to import test data. LDAP might not be ready yet.
    echo Try running this script again in a few seconds.
)

REM Cleanup
del netvision-test-data.ldif 2>nul

pause
