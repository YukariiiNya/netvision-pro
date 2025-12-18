@echo off
echo ========================================
echo Инициализация LDAP данных
echo ========================================
echo.

echo Создание организационных единиц...
docker exec netvision-ldap ldapadd -x -D "cn=admin,dc=netvision,dc=local" -w admin -c << EOF
dn: ou=users,dc=netvision,dc=local
objectClass: organizationalUnit
ou: users

dn: ou=groups,dc=netvision,dc=local
objectClass: organizationalUnit
ou: groups
EOF

echo.
echo Создание групп...
docker exec netvision-ldap ldapadd -x -D "cn=admin,dc=netvision,dc=local" -w admin -c << EOF
dn: cn=admins,ou=groups,dc=netvision,dc=local
objectClass: groupOfNames
cn: admins
description: Администраторы системы
member: cn=admin,dc=netvision,dc=local

dn: cn=operators,ou=groups,dc=netvision,dc=local
objectClass: groupOfNames
cn: operators
description: Операторы мониторинга
member: cn=admin,dc=netvision,dc=local

dn: cn=viewers,ou=groups,dc=netvision,dc=local
objectClass: groupOfNames
cn: viewers
description: Наблюдатели
member: cn=admin,dc=netvision,dc=local
EOF

echo.
echo Создание тестовых пользователей...
docker exec netvision-ldap ldapadd -x -D "cn=admin,dc=netvision,dc=local" -w admin -c << EOF
dn: uid=ipetrov,ou=users,dc=netvision,dc=local
objectClass: inetOrgPerson
objectClass: posixAccount
objectClass: shadowAccount
cn: Ivan Petrov
sn: Petrov
givenName: Ivan
uid: ipetrov
uidNumber: 1001
gidNumber: 1001
homeDirectory: /home/ipetrov
loginShell: /bin/bash
mail: ipetrov@netvision.local
userPassword: password123

dn: uid=msidorova,ou=users,dc=netvision,dc=local
objectClass: inetOrgPerson
objectClass: posixAccount
objectClass: shadowAccount
cn: Maria Sidorova
sn: Sidorova
givenName: Maria
uid: msidorova
uidNumber: 1002
gidNumber: 1002
homeDirectory: /home/msidorova
loginShell: /bin/bash
mail: msidorova@netvision.local
userPassword: password123

dn: uid=akozlov,ou=users,dc=netvision,dc=local
objectClass: inetOrgPerson
objectClass: posixAccount
objectClass: shadowAccount
cn: Alex Kozlov
sn: Kozlov
givenName: Alex
uid: akozlov
uidNumber: 1003
gidNumber: 1003
homeDirectory: /home/akozlov
loginShell: /bin/bash
mail: akozlov@netvision.local
userPassword: password123
EOF

echo.
echo Добавление пользователей в группы...
docker exec netvision-ldap ldapmodify -x -D "cn=admin,dc=netvision,dc=local" -w admin << EOF
dn: cn=admins,ou=groups,dc=netvision,dc=local
changetype: modify
add: member
member: uid=ipetrov,ou=users,dc=netvision,dc=local

dn: cn=operators,ou=groups,dc=netvision,dc=local
changetype: modify
add: member
member: uid=msidorova,ou=users,dc=netvision,dc=local

dn: cn=viewers,ou=groups,dc=netvision,dc=local
changetype: modify
add: member
member: uid=akozlov,ou=users,dc=netvision,dc=local
EOF

echo.
echo ========================================
echo LDAP инициализация завершена!
echo ========================================
echo.
echo Созданные группы:
echo   - admins (Администраторы)
echo   - operators (Операторы)
echo   - viewers (Наблюдатели)
echo.
echo Созданные пользователи:
echo   - ipetrov / password123 (Администратор)
echo   - msidorova / password123 (Оператор)
echo   - akozlov / password123 (Наблюдатель)
echo.
pause
