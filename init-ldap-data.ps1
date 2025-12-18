# LDAP Data Initialization for NetVision Pro
Write-Host "========================================"
Write-Host "LDAP Data Initialization"
Write-Host "========================================"
Write-Host ""

# Create LDIF content
$ldifContent = @"
dn: ou=users,dc=netvision,dc=local
objectClass: organizationalUnit
ou: users

dn: ou=groups,dc=netvision,dc=local
objectClass: organizationalUnit
ou: groups

dn: cn=admins,ou=groups,dc=netvision,dc=local
objectClass: groupOfNames
cn: admins
description: System Administrators
member: cn=admin,dc=netvision,dc=local

dn: cn=operators,ou=groups,dc=netvision,dc=local
objectClass: groupOfNames
cn: operators
description: Monitoring Operators
member: cn=admin,dc=netvision,dc=local

dn: cn=viewers,ou=groups,dc=netvision,dc=local
objectClass: groupOfNames
cn: viewers
description: Viewers Only
member: cn=admin,dc=netvision,dc=local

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
"@

$ldifPath = ".\data\ldap-init.ldif"
$ldifContent | Out-File -FilePath $ldifPath -Encoding ASCII -NoNewline
$ldifContent | Out-File -FilePath $ldifPath -Encoding ASCII

Write-Host "Copying LDIF to container..."
docker cp $ldifPath netvision-ldap:/tmp/init.ldif

Write-Host "Importing data to LDAP..."
docker exec netvision-ldap ldapadd -x -D "cn=admin,dc=netvision,dc=local" -w admin -f /tmp/init.ldif -c

$modifyLdif = @"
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
"@

$modifyPath = ".\data\ldap-modify.ldif"
$modifyLdif | Out-File -FilePath $modifyPath -Encoding ASCII

Write-Host "Adding users to groups..."
docker cp $modifyPath netvision-ldap:/tmp/modify.ldif
docker exec netvision-ldap ldapmodify -x -D "cn=admin,dc=netvision,dc=local" -w admin -f /tmp/modify.ldif -c

Write-Host ""
Write-Host "========================================"
Write-Host "LDAP Initialization Complete!"
Write-Host "========================================"
Write-Host ""
Write-Host "Groups created:"
Write-Host "  admins - System Administrators"
Write-Host "  operators - Monitoring Operators"
Write-Host "  viewers - Viewers Only"
Write-Host ""
Write-Host "Users created:"
Write-Host "  ipetrov / password123 - Admin"
Write-Host "  msidorova / password123 - Operator"
Write-Host "  akozlov / password123 - Viewer"
Write-Host ""
