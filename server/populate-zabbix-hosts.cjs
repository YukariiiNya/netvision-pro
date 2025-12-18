/**
 * Скрипт для добавления устройств в Zabbix
 * Запускается внутри Docker контейнера
 */

const axios = require('axios');

const ZABBIX_URL = 'http://zabbix-web:8080/api_jsonrpc.php';
const ZABBIX_USER = 'Admin';
const ZABBIX_PASSWORD = 'zabbix';

let authToken = null;

// Категории устройств
const DEVICE_CATEGORIES = [
  { type: 'switch', count: 100, groupName: 'Switches', subnet: '192.168.1' },
  { type: 'router', count: 100, groupName: 'Routers', subnet: '10.0.0' },
  { type: 'server', count: 100, groupName: 'Servers', subnet: '10.0.10' },
  { type: 'printer', count: 100, groupName: 'Printers', subnet: '192.168.5' },
  { type: 'computer', count: 100, groupName: 'Computers', subnet: '192.168.10' }
];

async function zabbixRequest(method, params) {
  const requestData = {
    jsonrpc: '2.0',
    method,
    params,
    id: Date.now(),
  };

  const headers = { 'Content-Type': 'application/json' };
  
  if (method !== 'user.login' && authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await axios.post(ZABBIX_URL, requestData, { headers });
  
  if (response.data.error) {
    throw new Error(response.data.error.data || response.data.error.message);
  }
  
  return response.data.result;
}

async function authenticate() {
  console.log('🔐 Аутентификация в Zabbix...');
  authToken = await zabbixRequest('user.login', {
    username: ZABBIX_USER,
    password: ZABBIX_PASSWORD,
  });
  console.log('✅ Аутентификация успешна');
}

async function getOrCreateHostGroup(groupName) {
  // Проверяем существование группы
  const groups = await zabbixRequest('hostgroup.get', {
    filter: { name: groupName }
  });

  if (groups.length > 0) {
    return groups[0].groupid;
  }

  // Создаем новую группу
  const result = await zabbixRequest('hostgroup.create', { name: groupName });
  console.log(`✅ Создана группа: ${groupName}`);
  return result.groupids[0];
}

async function createHost(hostname, name, ip, groupId, deviceType) {
  try {
    const result = await zabbixRequest('host.create', {
      host: hostname,
      name: name,
      interfaces: [{
        type: 1,
        main: 1,
        useip: 1,
        ip: ip,
        dns: '',
        port: '10050'
      }],
      groups: [{ groupid: groupId }],
      tags: [
        { tag: 'Type', value: deviceType },
        { tag: 'Environment', value: 'Production' }
      ]
    });
    return result.hostids[0];
  } catch (error) {
    if (error.message.includes('already exists')) {
      return null; // Хост уже существует
    }
    throw error;
  }
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║   Добавление устройств в Zabbix                        ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  await authenticate();

  let totalCreated = 0;
  let totalSkipped = 0;

  for (const category of DEVICE_CATEGORIES) {
    console.log(`\n📦 Создание ${category.count} устройств: ${category.type.toUpperCase()}`);
    
    const groupId = await getOrCreateHostGroup(category.groupName);
    let created = 0;
    let skipped = 0;

    for (let i = 1; i <= category.count; i++) {
      const hostname = `${category.type}-${String(i).padStart(3, '0')}`;
      const name = `${category.type.toUpperCase()}-${String(i).padStart(4, '0')}`;
      const ip = `${category.subnet}.${(i % 254) + 1}`;

      try {
        const hostId = await createHost(hostname, name, ip, groupId, category.type);
        if (hostId) {
          created++;
        } else {
          skipped++;
        }
        
        if (i % 20 === 0) {
          process.stdout.write(`\r   Прогресс: ${i}/${category.count}`);
        }
      } catch (error) {
        console.error(`\n   ❌ Ошибка: ${hostname} - ${error.message}`);
      }
    }

    console.log(`\n✅ ${category.type}: создано ${created}, пропущено ${skipped}`);
    totalCreated += created;
    totalSkipped += skipped;
  }

  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║                  ИТОГО                                  ║');
  console.log('╚════════════════════════════════════════════════════════╝');
  console.log(`Создано: ${totalCreated}`);
  console.log(`Пропущено (уже существуют): ${totalSkipped}`);
  console.log('\n✅ Готово! Устройства добавлены в Zabbix.');
}

main().catch(console.error);
