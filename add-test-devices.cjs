// Скрипт для добавления тестовых устройств в Zabbix
const axios = require('axios');

const ZABBIX_URL = 'http://localhost:8080/api_jsonrpc.php';
const USERNAME = 'Admin';
const PASSWORD = 'zabbix';

let authToken = null;

// Конфигурация устройств
const DEVICE_CONFIGS = [
  {
    type: 'Коммутаторы',
    groupId: '23',
    prefix: 'Switch',
    count: 20,
    ipStart: '192.168.1.',
    ipOffset: 1
  },
  {
    type: 'Маршрутизаторы',
    groupId: '24',
    prefix: 'Router',
    count: 20,
    ipStart: '192.168.2.',
    ipOffset: 1
  },
  {
    type: 'Серверы',
    groupId: '25',
    prefix: 'Server',
    count: 20,
    ipStart: '192.168.3.',
    ipOffset: 1
  },
  {
    type: 'Принтеры',
    groupId: '26',
    prefix: 'Printer',
    count: 20,
    ipStart: '192.168.4.',
    ipOffset: 1
  },
  {
    type: 'Компьютеры',
    groupId: '27',
    prefix: 'PC',
    count: 20,
    ipStart: '192.168.5.',
    ipOffset: 1
  }
];

async function authenticate() {
  try {
    const response = await axios.post(ZABBIX_URL, {
      jsonrpc: '2.0',
      method: 'user.login',
      params: {
        username: USERNAME,
        password: PASSWORD
      },
      id: 1
    });

    if (response.data.result) {
      authToken = response.data.result;
      console.log('✅ Подключено к Zabbix\n');
      return true;
    }
    return false;
  } catch (error) {
    console.error('❌ Ошибка подключения:', error.message);
    return false;
  }
}

async function createHost(name, ip, groupId) {
  try {
    const response = await axios.post(ZABBIX_URL, {
      jsonrpc: '2.0',
      method: 'host.create',
      params: {
        host: name,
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
        tags: [{
          tag: 'Source',
          value: 'Test Data'
        }]
      },
      id: 2
    }, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (response.data.result && response.data.result.hostids) {
      return response.data.result.hostids[0];
    } else if (response.data.error) {
      if (response.data.error.data && response.data.error.data.includes('already exists')) {
        return 'exists';
      }
      return null;
    }
    return null;
  } catch (error) {
    return null;
  }
}

async function main() {
  console.log('🚀 Добавление тестовых устройств в Zabbix\n');
  console.log('📊 Будет создано:');
  DEVICE_CONFIGS.forEach(config => {
    console.log(`   - ${config.count} ${config.type}`);
  });
  console.log(`   Всего: ${DEVICE_CONFIGS.reduce((sum, c) => sum + c.count, 0)} устройств\n`);

  const authenticated = await authenticate();
  if (!authenticated) {
    console.log('❌ Не удалось подключиться к Zabbix');
    return;
  }

  let totalCreated = 0;
  let totalExists = 0;
  let totalFailed = 0;

  for (const config of DEVICE_CONFIGS) {
    console.log(`\n📁 Создание: ${config.type}`);
    console.log('─'.repeat(50));

    for (let i = 1; i <= config.count; i++) {
      const name = `${config.prefix}-${String(i).padStart(2, '0')}`;
      const ip = `${config.ipStart}${config.ipOffset + i - 1}`;

      const result = await createHost(name, ip, config.groupId);

      if (result && result !== 'exists') {
        process.stdout.write(`✅ ${name} (${ip})\n`);
        totalCreated++;
      } else if (result === 'exists') {
        process.stdout.write(`⚠️  ${name} - уже существует\n`);
        totalExists++;
      } else {
        process.stdout.write(`❌ ${name} - ошибка\n`);
        totalFailed++;
      }

      // Небольшая задержка чтобы не перегрузить API
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  console.log('\n' + '═'.repeat(50));
  console.log('📊 Итоги:');
  console.log(`   ✅ Создано: ${totalCreated}`);
  console.log(`   ⚠️  Уже существовало: ${totalExists}`);
  console.log(`   ❌ Ошибок: ${totalFailed}`);
  console.log(`   📦 Всего: ${totalCreated + totalExists + totalFailed}`);
  console.log('═'.repeat(50));

  console.log('\n💡 Что дальше:');
  console.log('   1. Перезапустите NetVision Pro (или обновите страницу)');
  console.log('   2. Устройства автоматически импортируются из Zabbix');
  console.log('   3. Проверьте страницы по категориям:');
  console.log('      • Коммутаторы - 20 устройств');
  console.log('      • Маршрутизаторы - 20 устройств');
  console.log('      • Серверы - 20 устройств');
  console.log('      • Принтеры - 20 устройств');
  console.log('      • Компьютеры - 20 устройств');
  console.log('\n✅ Готово!');
}

main();
