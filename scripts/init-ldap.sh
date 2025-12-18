#!/bin/bash
# Скрипт инициализации LDAP с тестовыми пользователями и группами

LDAP_HOST="localhost"
LDAP_ADMIN="cn=admin,dc=netvision,dc=local"
LDAP_PASSWORD="admin"

echo "Ожидание запуска LDAP сервера..."
sleep 5

# Создание организационных единиц и групп
ldapadd -x -H ldap://$LDAP_HOST -D "$LDAP_ADMIN" -w "$LDAP_PASSWORD" << 'EOF'
# Организационная единица для пользователей
dn: ou=users,dc=netvision,dc=local
objectClass: organizationalUnit
ou: users

# Организационная единица для групп
dn: ou=groups,dc=netvision,dc=local
objectClass: organizationalUnit
ou: groups

# Группа администраторов
dn: cn=admins,ou=groups,dc=netvision,dc=local
objectClass: groupOfNames
cn: admins
description: Администраторы системы
member: cn=admin,dc=netvision,dc=local

# Группа операторов
dn: cn=operators,ou=groups,dc=netvision,dc=local
objectClass: groupOfNames
cn: operators
description: Операторы мониторинга
member: cn=admin,dc=netvision,dc=local

# Группа наблюдателей
dn: cn=viewers,ou=groups,dc=netvision,dc=local
objectClass: groupOfNames
cn: viewers
description: Только просмотр
member: cn=admin,dc=netvision,dc=local

# Тестовый администратор
dn: cn=Ivan Petrov,ou=users,dc=netvision,dc=local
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

# Тестовый оператор
dn: cn=Maria Sidorova,ou=users,dc=netvision,dc=local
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

# Тестовый наблюдатель
dn: cn=Alex Kozlov,ou=users,dc=netvision,dc=local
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

# Добавление пользователей в группы
ldapmodify -x -H ldap://$LDAP_HOST -D "$LDAP_ADMIN" -w "$LDAP_PASSWORD" << 'EOF'
dn: cn=admins,ou=groups,dc=netvision,dc=local
changetype: modify
add: member
member: cn=Ivan Petrov,ou=users,dc=netvision,dc=local

dn: cn=operators,ou=groups,dc=netvision,dc=local
changetype: modify
add: member
member: cn=Maria Sidorova,ou=users,dc=netvision,dc=local

dn: cn=viewers,ou=groups,dc=netvision,dc=local
changetype: modify
add: member
member: cn=Alex Kozlov,ou=users,dc=netvision,dc=local
EOF

echo "LDAP инициализация завершена!"
echo ""
echo "Созданные группы:"
echo "  - admins (Администраторы)"
echo "  - operators (Операторы)"
echo "  - viewers (Наблюдатели)"
echo ""
echo "Созданные пользователи:"
echo "  - ipetrov / password123 (Администратор)"
echo "  - msidorova / password123 (Оператор)"
echo "  - akozlov / password123 (Наблюдатель)"
