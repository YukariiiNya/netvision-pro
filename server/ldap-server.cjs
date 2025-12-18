const express = require('express');
const cors = require('cors');
const ldap = require('ldapjs');

const app = express();
app.use(cors());
app.use(express.json());

// LDAP Configuration
const LDAP_CONFIG = {
  url: process.env.LDAP_URL || 'ldap://localhost:389',
  baseDN: process.env.LDAP_BASE_DN || 'dc=netvision,dc=local',
  adminDN: process.env.LDAP_ADMIN_DN || 'cn=admin,dc=netvision,dc=local',
  adminPassword: process.env.LDAP_ADMIN_PASSWORD || 'admin',
  userSearchBase: process.env.LDAP_USER_SEARCH_BASE || 'ou=users,dc=netvision,dc=local',
  groupSearchBase: process.env.LDAP_GROUP_SEARCH_BASE || 'ou=groups,dc=netvision,dc=local',
};

// Role mapping based on LDAP groups
const ROLE_MAPPING = {
  'cn=admins,ou=groups,dc=netvision,dc=local': 'admin',
  'cn=operators,ou=groups,dc=netvision,dc=local': 'operator',
  'cn=viewers,ou=groups,dc=netvision,dc=local': 'viewer',
};

// Create LDAP client
function createClient() {
  return ldap.createClient({
    url: LDAP_CONFIG.url,
    timeout: 5000,
    connectTimeout: 5000,
  });
}

// Authenticate user against LDAP
app.post('/api/auth/ldap', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, error: 'Username and password required' });
  }

  const client = createClient();

  try {
    // First bind as admin to search for user
    await new Promise((resolve, reject) => {
      client.bind(LDAP_CONFIG.adminDN, LDAP_CONFIG.adminPassword, (err) => {
        if (err) reject(new Error('LDAP connection failed'));
        else resolve();
      });
    });

    // Search for user
    const userDN = await new Promise((resolve, reject) => {
      const searchOptions = {
        filter: `(uid=${username})`,
        scope: 'sub',
        attributes: ['dn', 'cn', 'sn', 'givenName', 'mail', 'uid'],
      };

      client.search(LDAP_CONFIG.userSearchBase, searchOptions, (err, searchRes) => {
        if (err) return reject(err);

        let userEntry = null;

        searchRes.on('searchEntry', (entry) => {
          // Convert DN object to string
          const dnString = entry.objectName.toString ? entry.objectName.toString() : String(entry.objectName);
          userEntry = {
            dn: dnString,
            ...entry.attributes.reduce((acc, attr) => {
              acc[attr.type] = attr.values[0];
              return acc;
            }, {}),
          };
        });

        searchRes.on('error', (err) => reject(err));

        searchRes.on('end', () => {
          if (userEntry) resolve(userEntry);
          else reject(new Error('User not found'));
        });
      });
    });

    // Bind as user to verify password
    await new Promise((resolve, reject) => {
      client.bind(userDN.dn, password, (err) => {
        if (err) reject(new Error('Invalid password'));
        else resolve();
      });
    });

    // Re-bind as admin to get user groups
    await new Promise((resolve, reject) => {
      client.bind(LDAP_CONFIG.adminDN, LDAP_CONFIG.adminPassword, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // Get user's groups
    const groups = await new Promise((resolve, reject) => {
      const searchOptions = {
        filter: `(member=${userDN.dn})`,
        scope: 'sub',
        attributes: ['dn', 'cn'],
      };

      const userGroups = [];

      client.search(LDAP_CONFIG.groupSearchBase, searchOptions, (err, searchRes) => {
        if (err) return reject(err);

        searchRes.on('searchEntry', (entry) => {
          const dnString = entry.objectName.toString ? entry.objectName.toString() : String(entry.objectName);
          userGroups.push(dnString.toLowerCase());
        });

        searchRes.on('error', (err) => reject(err));
        searchRes.on('end', () => resolve(userGroups));
      });
    });

    // Determine role
    let role = 'viewer';
    for (const [groupDN, groupRole] of Object.entries(ROLE_MAPPING)) {
      if (groups.includes(groupDN.toLowerCase())) {
        if (groupRole === 'admin') {
          role = 'admin';
          break;
        } else if (groupRole === 'operator' && role !== 'admin') {
          role = 'operator';
        }
      }
    }

    client.unbind();

    res.json({
      success: true,
      user: {
        username: userDN.uid,
        email: userDN.mail || `${userDN.uid}@netvision.local`,
        cn: userDN.cn,
        givenName: userDN.givenName,
        sn: userDN.sn,
        role,
        groups,
        isLDAPUser: true,
      },
    });
  } catch (error) {
    client.unbind();
    console.error('LDAP auth error:', error.message);
    res.status(401).json({ success: false, error: error.message });
  }
});

// Get all LDAP users (admin only)
app.get('/api/ldap/users', async (req, res) => {
  const client = createClient();

  try {
    await new Promise((resolve, reject) => {
      client.bind(LDAP_CONFIG.adminDN, LDAP_CONFIG.adminPassword, (err) => {
        if (err) reject(new Error('LDAP connection failed'));
        else resolve();
      });
    });

    const users = await new Promise((resolve, reject) => {
      const searchOptions = {
        filter: '(objectClass=inetOrgPerson)',
        scope: 'sub',
        attributes: ['uid', 'cn', 'sn', 'givenName', 'mail'],
      };

      const userList = [];

      client.search(LDAP_CONFIG.userSearchBase, searchOptions, (err, searchRes) => {
        if (err) return reject(err);

        searchRes.on('searchEntry', (entry) => {
          const user = entry.attributes.reduce((acc, attr) => {
            acc[attr.type] = attr.values[0];
            return acc;
          }, {});
          userList.push(user);
        });

        searchRes.on('error', (err) => reject(err));
        searchRes.on('end', () => resolve(userList));
      });
    });

    client.unbind();
    res.json({ success: true, users });
  } catch (error) {
    client.unbind();
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get all LDAP groups
app.get('/api/ldap/groups', async (req, res) => {
  const client = createClient();

  try {
    await new Promise((resolve, reject) => {
      client.bind(LDAP_CONFIG.adminDN, LDAP_CONFIG.adminPassword, (err) => {
        if (err) reject(new Error('LDAP connection failed'));
        else resolve();
      });
    });

    const groups = await new Promise((resolve, reject) => {
      const searchOptions = {
        filter: '(objectClass=groupOfNames)',
        scope: 'sub',
        attributes: ['cn', 'description', 'member'],
      };

      const groupList = [];

      client.search(LDAP_CONFIG.groupSearchBase, searchOptions, (err, searchRes) => {
        if (err) return reject(err);

        searchRes.on('searchEntry', (entry) => {
          const group = {
            cn: '',
            description: '',
            members: [],
          };
          entry.attributes.forEach((attr) => {
            if (attr.type === 'cn') group.cn = attr.values[0];
            if (attr.type === 'description') group.description = attr.values[0];
            if (attr.type === 'member') group.members = attr.values;
          });
          groupList.push(group);
        });

        searchRes.on('error', (err) => reject(err));
        searchRes.on('end', () => resolve(groupList));
      });
    });

    client.unbind();
    res.json({ success: true, groups });
  } catch (error) {
    client.unbind();
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check
app.get('/api/ldap/health', async (req, res) => {
  const client = createClient();

  try {
    await new Promise((resolve, reject) => {
      client.bind(LDAP_CONFIG.adminDN, LDAP_CONFIG.adminPassword, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    client.unbind();
    res.json({ success: true, status: 'connected', config: { url: LDAP_CONFIG.url, baseDN: LDAP_CONFIG.baseDN } });
  } catch (error) {
    res.status(503).json({ success: false, status: 'disconnected', error: error.message });
  }
});

const PORT = process.env.LDAP_API_PORT || 3003;
app.listen(PORT, () => {
  console.log(`🔐 LDAP API Server running on port ${PORT}`);
  console.log(`   LDAP URL: ${LDAP_CONFIG.url}`);
  console.log(`   Base DN: ${LDAP_CONFIG.baseDN}`);
});
