const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

// MySQL Configuration
const MYSQL_CONFIG = {
  host: process.env.MYSQL_HOST || 'mysql',
  port: process.env.MYSQL_PORT || 3306,
  user: process.env.MYSQL_USER || 'zabbix',
  password: process.env.MYSQL_PASSWORD || 'zabbix_password',
  database: process.env.MYSQL_DATABASE || 'zabbix',
};

// Zabbix Configuration
const ZABBIX_CONFIG = {
  url: process.env.ZABBIX_URL || 'http://zabbix-web:8080/api_jsonrpc.php',
  user: process.env.ZABBIX_USER || 'Admin',
  password: process.env.ZABBIX_PASSWORD || 'zabbix',
};

let zabbixAuthToken = null;

// Create MySQL connection pool
const pool = mysql.createPool(MYSQL_CONFIG);

// Zabbix API authentication
async function authenticateZabbix() {
  try {
    // Zabbix 7.x uses different parameter format
    const response = await axios.post(ZABBIX_CONFIG.url, {
      jsonrpc: '2.0',
      method: 'user.login',
      params: {
        username: ZABBIX_CONFIG.user,
        password: ZABBIX_CONFIG.password,
      },
      id: 1,
    });

    if (response.data.result) {
      zabbixAuthToken = response.data.result;
      console.log('✅ Zabbix authenticated');
      return true;
    }
    
    if (response.data.error) {
      console.error('❌ Zabbix auth error:', response.data.error);
    }
    
    return false;
  } catch (error) {
    console.error('❌ Zabbix auth failed:', error.message);
    if (error.response) {
      console.error('Response data:', error.response.data);
    }
    return false;
  }
}

// Zabbix API request
async function zabbixRequest(method, params) {
  if (!zabbixAuthToken) {
    await authenticateZabbix();
  }

  try {
    const requestData = {
      jsonrpc: '2.0',
      method,
      params,
      id: Date.now(),
    };

    const headers = {
      'Content-Type': 'application/json',
    };

    // Add auth token in header for Zabbix 7.x
    if (method !== 'user.login' && zabbixAuthToken) {
      headers['Authorization'] = `Bearer ${zabbixAuthToken}`;
    }

    const response = await axios.post(ZABBIX_CONFIG.url, requestData, { headers });

    if (response.data.error) {
      throw new Error(response.data.error.data || response.data.error.message);
    }

    return response.data.result;
  } catch (error) {
    console.error(`Zabbix API error (${method}):`, error.message);
    throw error;
  }
}

// Sync devices from Zabbix to MySQL
async function syncDevicesFromZabbix() {
  console.log('🔄 Starting device sync from Zabbix...');

  try {
    // Get all hosts from Zabbix
    const hosts = await zabbixRequest('host.get', {
      output: ['hostid', 'host', 'name', 'status', 'available'],
      selectInterfaces: ['ip', 'port'],
      selectTags: ['tag', 'value'],
    });

    console.log(`📊 Found ${hosts.length} hosts in Zabbix`);

    const connection = await pool.getConnection();

    let synced = 0;
    let created = 0;
    let updated = 0;

    for (const host of hosts) {
      const interface = host.interfaces && host.interfaces[0];
      const ipAddress = interface ? interface.ip : null;
      const port = interface ? interface.port : 10050;

      // Determine device type from tags
      let deviceType = 'unknown';
      if (host.tags) {
        const typeTag = host.tags.find(t => t.tag === 'Type' || t.tag === 'type');
        if (typeTag) deviceType = typeTag.value;
      }

      // Check if device exists
      const [existing] = await connection.execute(
        'SELECT id FROM devices WHERE zabbix_hostid = ?',
        [host.hostid]
      );

      const deviceData = {
        zabbix_hostid: host.hostid,
        hostname: host.host,
        device_name: host.name,
        device_type: deviceType,
        ip_address: ipAddress,
        port: port,
        status: host.status === '0' ? 'active' : 'disabled',
        availability: host.available || 0,
        zabbix_status: host.status,
        synced_at: new Date(),
      };

      if (existing.length > 0) {
        // Update existing device
        await connection.execute(
          `UPDATE devices SET 
            hostname = ?, device_name = ?, device_type = ?, 
            ip_address = ?, port = ?, status = ?, 
            availability = ?, zabbix_status = ?, synced_at = NOW()
          WHERE zabbix_hostid = ?`,
          [
            deviceData.hostname,
            deviceData.device_name,
            deviceData.device_type,
            deviceData.ip_address,
            deviceData.port,
            deviceData.status,
            deviceData.availability,
            deviceData.zabbix_status,
            deviceData.zabbix_hostid,
          ]
        );
        updated++;
      } else {
        // Insert new device
        await connection.execute(
          `INSERT INTO devices 
            (zabbix_hostid, hostname, device_name, device_type, ip_address, port, status, availability, zabbix_status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            deviceData.zabbix_hostid,
            deviceData.hostname,
            deviceData.device_name,
            deviceData.device_type,
            deviceData.ip_address,
            deviceData.port,
            deviceData.status,
            deviceData.availability,
            deviceData.zabbix_status,
          ]
        );
        created++;
      }

      synced++;
    }

    connection.release();

    console.log(`✅ Sync complete: ${synced} total, ${created} created, ${updated} updated`);

    return { success: true, synced, created, updated };
  } catch (error) {
    console.error('❌ Sync failed:', error.message);
    return { success: false, error: error.message };
  }
}

// API Endpoints

// Get all devices
app.get('/api/devices', async (req, res) => {
  try {
    const { type, status, search } = req.query;

    let query = 'SELECT * FROM devices WHERE 1=1';
    const params = [];

    if (type) {
      query += ' AND device_type = ?';
      params.push(type);
    }

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (device_name LIKE ? OR hostname LIKE ? OR ip_address LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY device_name';

    const [devices] = await pool.execute(query, params);

    res.json({ success: true, devices, count: devices.length });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get device by ID
app.get('/api/devices/:id', async (req, res) => {
  try {
    const [devices] = await pool.execute(
      'SELECT d.*, e.* FROM devices d LEFT JOIN devices_extended e ON d.id = e.device_id WHERE d.id = ?',
      [req.params.id]
    );

    if (devices.length === 0) {
      return res.status(404).json({ success: false, error: 'Device not found' });
    }

    res.json({ success: true, device: devices[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update device extended info
app.put('/api/devices/:id/extended', async (req, res) => {
  try {
    const { location, inventory_number, serial_number, manufacturer, model, notes, responsible_person, department } = req.body;

    // Check if extended info exists
    const [existing] = await pool.execute(
      'SELECT id FROM devices_extended WHERE device_id = ?',
      [req.params.id]
    );

    if (existing.length > 0) {
      // Update
      await pool.execute(
        `UPDATE devices_extended SET 
          location = ?, inventory_number = ?, serial_number = ?, 
          manufacturer = ?, model = ?, notes = ?, 
          responsible_person = ?, department = ?, updated_at = NOW()
        WHERE device_id = ?`,
        [location, inventory_number, serial_number, manufacturer, model, notes, responsible_person, department, req.params.id]
      );
    } else {
      // Insert
      await pool.execute(
        `INSERT INTO devices_extended 
          (device_id, location, inventory_number, serial_number, manufacturer, model, notes, responsible_person, department)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [req.params.id, location, inventory_number, serial_number, manufacturer, model, notes, responsible_person, department]
      );
    }

    res.json({ success: true, message: 'Extended info updated' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Sync devices from Zabbix
app.post('/api/devices/sync', async (req, res) => {
  try {
    const result = await syncDevicesFromZabbix();
    res.json(result);
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Create new device and add to Zabbix
app.post('/api/devices', async (req, res) => {
  try {
    const { 
      name, 
      hostname, 
      ip_address, 
      device_type, 
      location, 
      tags = [],
      inventory_number,
      serial_number,
      manufacturer,
      model,
      notes,
      responsible_person,
      department
    } = req.body;

    if (!name || !ip_address) {
      return res.status(400).json({ 
        success: false, 
        error: 'Name and IP address are required' 
      });
    }

    // Generate hostname if not provided
    const deviceHostname = hostname || name.toLowerCase().replace(/[^a-z0-9]/g, '-');

    // Prepare tags for Zabbix
    const zabbixTags = [
      { tag: 'Type', value: device_type || 'unknown' },
      { tag: 'Location', value: location || 'Unknown' },
      { tag: 'Source', value: 'NetVision' },
      ...tags.map(t => ({ tag: t.name || t.tag, value: t.value }))
    ];

    // Get or create host group based on device type
    const groupName = getGroupNameByType(device_type);
    let groupId = await getOrCreateHostGroup(groupName);

    // Create host in Zabbix
    console.log(`📝 Creating device in Zabbix: ${name}`);
    
    const hostResult = await zabbixRequest('host.create', {
      host: deviceHostname,
      name: name,
      groups: [{ groupid: groupId }],
      interfaces: [{
        type: 1, // Agent
        main: 1,
        useip: 1,
        ip: ip_address,
        dns: '',
        port: '10050'
      }],
      tags: zabbixTags
    });

    const zabbixHostId = hostResult.hostids[0];
    console.log(`✅ Created in Zabbix with hostid: ${zabbixHostId}`);

    // Save to MySQL
    const connection = await pool.getConnection();
    
    const [insertResult] = await connection.execute(
      `INSERT INTO devices 
        (zabbix_hostid, hostname, device_name, device_type, ip_address, port, status, availability, zabbix_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [zabbixHostId, deviceHostname, name, device_type || 'unknown', ip_address, 10050, 'active', 0, '0']
    );

    const deviceId = insertResult.insertId;

    // Save extended info if provided
    if (location || inventory_number || serial_number || manufacturer || model || notes || responsible_person || department) {
      await connection.execute(
        `INSERT INTO devices_extended 
          (device_id, location, inventory_number, serial_number, manufacturer, model, notes, responsible_person, department)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [deviceId, location || null, inventory_number || null, serial_number || null, manufacturer || null, model || null, notes || null, responsible_person || null, department || null]
      );
    }

    // Save tags to local DB
    if (tags.length > 0) {
      for (const tag of tags) {
        await connection.execute(
          'INSERT INTO device_tags (device_id, tag_name, tag_value) VALUES (?, ?, ?)',
          [deviceId, tag.name || tag.tag, tag.value]
        );
      }
    }

    connection.release();

    res.json({ 
      success: true, 
      message: 'Device created successfully',
      device: {
        id: deviceId,
        zabbix_hostid: zabbixHostId,
        hostname: deviceHostname,
        device_name: name,
        device_type: device_type || 'unknown',
        ip_address,
        status: 'active'
      }
    });

  } catch (error) {
    console.error('❌ Error creating device:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete device from both MySQL and Zabbix
app.delete('/api/devices/:id', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    
    // Get device info
    const [devices] = await connection.execute(
      'SELECT zabbix_hostid FROM devices WHERE id = ?',
      [req.params.id]
    );

    if (devices.length === 0) {
      connection.release();
      return res.status(404).json({ success: false, error: 'Device not found' });
    }

    const zabbixHostId = devices[0].zabbix_hostid;

    // Delete from Zabbix
    if (zabbixHostId) {
      try {
        await zabbixRequest('host.delete', [zabbixHostId]);
        console.log(`✅ Deleted from Zabbix: ${zabbixHostId}`);
      } catch (err) {
        console.warn(`⚠️ Could not delete from Zabbix: ${err.message}`);
      }
    }

    // Delete from MySQL
    await connection.execute('DELETE FROM device_tags WHERE device_id = ?', [req.params.id]);
    await connection.execute('DELETE FROM devices_extended WHERE device_id = ?', [req.params.id]);
    await connection.execute('DELETE FROM devices WHERE id = ?', [req.params.id]);

    connection.release();

    res.json({ success: true, message: 'Device deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Update device
app.put('/api/devices/:id', async (req, res) => {
  try {
    const { name, ip_address, device_type, location, tags } = req.body;
    
    const connection = await pool.getConnection();
    
    // Get current device
    const [devices] = await connection.execute(
      'SELECT * FROM devices WHERE id = ?',
      [req.params.id]
    );

    if (devices.length === 0) {
      connection.release();
      return res.status(404).json({ success: false, error: 'Device not found' });
    }

    const device = devices[0];

    // Update in Zabbix
    if (device.zabbix_hostid) {
      const updateParams = { hostid: device.zabbix_hostid };
      
      if (name) updateParams.name = name;
      if (ip_address) {
        // Get interface ID first
        const interfaces = await zabbixRequest('hostinterface.get', {
          hostids: device.zabbix_hostid,
          output: ['interfaceid']
        });
        if (interfaces.length > 0) {
          await zabbixRequest('hostinterface.update', {
            interfaceid: interfaces[0].interfaceid,
            ip: ip_address
          });
        }
      }
      
      // Update tags in Zabbix
      if (tags && tags.length > 0) {
        const zabbixTags = [
          { tag: 'Type', value: device_type || device.device_type },
          { tag: 'Location', value: location || 'Unknown' },
          { tag: 'Source', value: 'NetVision' },
          ...tags.map(t => ({ tag: t.name || t.tag, value: t.value }))
        ];
        updateParams.tags = zabbixTags;
      }

      await zabbixRequest('host.update', updateParams);
    }

    // Update in MySQL
    await connection.execute(
      `UPDATE devices SET 
        device_name = COALESCE(?, device_name),
        ip_address = COALESCE(?, ip_address),
        device_type = COALESCE(?, device_type),
        synced_at = NOW()
      WHERE id = ?`,
      [name, ip_address, device_type, req.params.id]
    );

    // Update tags
    if (tags) {
      await connection.execute('DELETE FROM device_tags WHERE device_id = ?', [req.params.id]);
      for (const tag of tags) {
        await connection.execute(
          'INSERT INTO device_tags (device_id, tag_name, tag_value) VALUES (?, ?, ?)',
          [req.params.id, tag.name || tag.tag, tag.value]
        );
      }
    }

    connection.release();

    res.json({ success: true, message: 'Device updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get device tags
app.get('/api/devices/:id/tags', async (req, res) => {
  try {
    const [tags] = await pool.execute(
      'SELECT * FROM device_tags WHERE device_id = ?',
      [req.params.id]
    );
    res.json({ success: true, tags });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Helper: Get group name by device type
function getGroupNameByType(type) {
  const typeMap = {
    'switch': 'Switches',
    'router': 'Routers',
    'server': 'Servers',
    'printer': 'Printers',
    'computer': 'Computers',
    'firewall': 'Firewalls',
    'access_point': 'Access Points',
    'storage': 'Storage',
    'ups': 'UPS',
    'camera': 'Cameras'
  };
  return typeMap[type?.toLowerCase()] || 'Other Devices';
}

// Helper: Get or create host group in Zabbix
async function getOrCreateHostGroup(groupName) {
  try {
    // Check if group exists
    const groups = await zabbixRequest('hostgroup.get', {
      filter: { name: groupName }
    });

    if (groups.length > 0) {
      return groups[0].groupid;
    }

    // Create new group
    const result = await zabbixRequest('hostgroup.create', {
      name: groupName
    });

    return result.groupids[0];
  } catch (error) {
    console.error(`Error with host group ${groupName}:`, error.message);
    // Return default group (usually "2" for "Linux servers" or similar)
    return '2';
  }
}

// Get device statistics
app.get('/api/devices/stats', async (req, res) => {
  try {
    const [total] = await pool.execute('SELECT COUNT(*) as count FROM devices');
    const [byType] = await pool.execute('SELECT device_type, COUNT(*) as count FROM devices GROUP BY device_type');
    const [byStatus] = await pool.execute('SELECT status, COUNT(*) as count FROM devices GROUP BY status');

    res.json({
      success: true,
      stats: {
        total: total[0].count,
        byType: byType,
        byStatus: byStatus,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check
app.get('/api/health', async (req, res) => {
  try {
    await pool.execute('SELECT 1');
    const zabbixOk = await authenticateZabbix();

    res.json({
      success: true,
      mysql: 'connected',
      zabbix: zabbixOk ? 'connected' : 'disconnected',
    });
  } catch (error) {
    res.status(503).json({ success: false, error: error.message });
  }
});

// Auto-sync every 5 minutes
setInterval(async () => {
  console.log('⏰ Auto-sync triggered');
  await syncDevicesFromZabbix();
}, 5 * 60 * 1000);

// Initial sync on startup
setTimeout(async () => {
  console.log('🚀 Initial sync...');
  await authenticateZabbix();
  await syncDevicesFromZabbix();
}, 10000); // Wait 10 seconds for Zabbix to be ready

const PORT = process.env.DEVICES_API_PORT || 3004;
app.listen(PORT, () => {
  console.log(`📡 Devices API Server running on port ${PORT}`);
  console.log(`   MySQL: ${MYSQL_CONFIG.host}:${MYSQL_CONFIG.port}`);
  console.log(`   Zabbix: ${ZABBIX_CONFIG.url}`);
});
