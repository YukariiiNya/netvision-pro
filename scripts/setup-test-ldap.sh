#!/bin/bash

# Script to setup test LDAP users and groups for NetVision Pro

echo "🔧 Setting up test LDAP data..."

# Wait for LDAP to be ready
echo "⏳ Waiting for LDAP server to start..."
sleep 5

# Create LDIF file with test data
cat > /tmp/netvision-test-data.ldif << 'EOF'
# Create organizational units
dn: ou=users,dc=test,dc=local
objectClass: organizationalUnit
ou: users

dn: ou=groups,dc=test,dc=local
objectClass: organizationalUnit
ou: groups

# Create admin group
dn: cn=admins,ou=groups,dc=test,dc=local
objectClass: groupOfNames
cn: admins
member: uid=admin,ou=users,dc=test,dc=local

# Create users group
dn: cn=users,ou=groups,dc=test,dc=local
objectClass: groupOfNames
cn: users
member: uid=user1,ou=users,dc=test,dc=local
member: uid=user2,ou=users,dc=test,dc=local

# Create test admin user
dn: uid=admin,ou=users,dc=test,dc=local
objectClass: inetOrgPerson
objectClass: posixAccount
objectClass: shadowAccount
uid: admin
cn: Admin User
sn: User
givenName: Admin
mail: admin@test.local
userPassword: admin123
uidNumber: 10001
gidNumber: 10001
homeDirectory: /home/admin
loginShell: /bin/bash
memberOf: cn=admins,ou=groups,dc=test,dc=local

# Create test regular user 1
dn: uid=user1,ou=users,dc=test,dc=local
objectClass: inetOrgPerson
objectClass: posixAccount
objectClass: shadowAccount
uid: user1
cn: Test User One
sn: One
givenName: Test User
mail: user1@test.local
userPassword: password123
uidNumber: 10002
gidNumber: 10002
homeDirectory: /home/user1
loginShell: /bin/bash
memberOf: cn=users,ou=groups,dc=test,dc=local

# Create test regular user 2
dn: uid=user2,ou=users,dc=test,dc=local
objectClass: inetOrgPerson
objectClass: posixAccount
objectClass: shadowAccount
uid: user2
cn: Test User Two
sn: Two
givenName: Test User
mail: user2@test.local
userPassword: password456
uidNumber: 10003
gidNumber: 10003
homeDirectory: /home/user2
loginShell: /bin/bash
memberOf: cn=users,ou=groups,dc=test,dc=local
EOF

# Import data into LDAP
echo "📥 Importing test data into LDAP..."
docker exec netvision-ldap ldapadd -x -D "cn=admin,dc=test,dc=local" -w admin -f /tmp/netvision-test-data.ldif 2>/dev/null

if [ $? -eq 0 ]; then
    echo "✅ Test LDAP data imported successfully!"
    echo ""
    echo "📋 Test Credentials:"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo "Admin User:"
    echo "  Username: admin"
    echo "  Password: admin123"
    echo "  Role: admin"
    echo ""
    echo "Regular User 1:"
    echo "  Username: user1"
    echo "  Password: password123"
    echo "  Role: user"
    echo ""
    echo "Regular User 2:"
    echo "  Username: user2"
    echo "  Password: password456"
    echo "  Role: user"
    echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
    echo ""
    echo "🌐 phpLDAPadmin: http://localhost:8090"
    echo "   Login DN: cn=admin,dc=test,dc=local"
    echo "   Password: admin"
    echo ""
    echo "⚙️  Update your .env.local:"
    echo "   VITE_LDAP_ENABLED=true"
    echo "   VITE_LDAP_URL=ldap://localhost:389"
    echo "   VITE_LDAP_BASE_DN=dc=test,dc=local"
    echo "   VITE_LDAP_USER_FILTER=(uid={username})"
    echo "   VITE_LDAP_ADMIN_GROUP=cn=admins,ou=groups,dc=test,dc=local"
else
    echo "❌ Failed to import test data. LDAP might not be ready yet."
    echo "   Try running this script again in a few seconds."
fi
