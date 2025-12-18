// Отладка: проверяем что приходит из Zabbix API
const axios = require('axios');

const ZABBIX_URL = 'http://localhost:8080/api_jsonrpc.php';

async function debug() {
  console.log('🔍 Отладка импорта устройств из Zabbix\n');

  // Аутентификация
  const authResponse = await axios.post(ZABBIX_URL, {
    jsonrpc: '2.0',
    method: 'user.login',
    params: {
      username: 'Admin',
      password: 'zabbix'
    },
    id: 1
  });

  const token = authResponse.data.result;
  console.log('✅ Подключено к Zabbix\n');

  // Получаем хосты с группами (пробуем разные варианты)
  console.log('Попытка 1: selectGroups...');
  let hostsResponse = await axios.post(ZABBIX_URL, {
    jsonrpc: '2.0',
    method: 'host.get',
    params: {
      output: ['hostid', 'host', 'name', 'status'],
      selectInterfaces: ['ip'],
      selectGroups: ['name', 'groupid']
    },
    id: 2
  }, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });

  let hosts = hostsResponse.data.result || [];
  
  // Если группы не пришли, пробуем другой способ
  if (hosts.length > 0 && (!hosts[0].groups || hosts[0].groups.length === 0)) {
    console.log('Попытка 2: selectHostGroups...');
    hostsResponse = await axios.post(ZABBIX_URL, {
      jsonrpc: '2.0',
      method: 'host.get',
      params: {
        output: ['hostid', 'host', 'name', 'status'],
        selectInterfaces: ['ip'],
        selectHostGroups: ['name', 'groupid']
      },
      id: 3
    }, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const hostsWithGroups = hostsResponse.data.result || [];
    if (hostsWithGroups.length > 0) {
      hosts = hostsWithGroups;
    }
  }
  
  // Если все еще нет групп, получаем их отдельно для каждого хоста
  if (hosts.length > 0 && (!hosts[0].groups || hosts[0].groups.length === 0)) {
    console.log('Попытка 3: получаем группы отдельно для каждого хоста...\n');
    
    for (const host of hosts) {
      const groupsResponse = await axios.post(ZABBIX_URL, {
        jsonrpc: '2.0',
        method: 'hostgroup.get',
        params: {
          output: ['name', 'groupid'],
          hostids: host.hostid
        },
        id: 4
      }, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      
      host.groups = groupsResponse.data.result || [];
    }
  }
  
  console.log(`📊 Найдено хостов: ${hosts.length}\n`);

  hosts.forEach((host, index) => {
    console.log(`${index + 1}. ${host.name || host.host}`);
    console.log(`   Host ID: ${host.hostid}`);
    console.log(`   IP: ${host.interfaces?.[0]?.ip || 'N/A'}`);
    console.log(`   Статус: ${host.status === '0' ? 'Enabled' : 'Disabled'}`);
    
    if (host.groups && host.groups.length > 0) {
      console.log(`   Группы:`);
      host.groups.forEach(g => {
        console.log(`     - ${g.name}`);
      });
    } else {
      console.log(`   ⚠️ Нет групп!`);
    }
    
    // Определяем тип по группам
    const groupNames = host.groups ? host.groups.map(g => g.name) : [];
    let detectedType = 'server'; // по умолчанию
    
    for (const groupName of groupNames) {
      const lower = groupName.toLowerCase();
      if (lower.includes('коммутатор') || lower.includes('switch')) {
        detectedType = 'switch';
        break;
      } else if (lower.includes('маршрутизатор') || lower.includes('router')) {
        detectedType = 'router';
        break;
      } else if (lower.includes('принтер') || lower.includes('printer')) {
        detectedType = 'printer';
        break;
      } else if (lower.includes('компьютер') || lower.includes('computer')) {
        detectedType = 'computer';
        break;
      } else if (lower.includes('сервер') || lower.includes('server')) {
        detectedType = 'server';
        break;
      }
    }
    
    console.log(`   🎯 Определенный тип: ${detectedType}`);
    console.log('');
  });

  console.log('💡 Если тип определяется неправильно:');
  console.log('   1. Проверьте что устройство в правильной группе в Zabbix');
  console.log('   2. Перезапустите NetVision Pro');
  console.log('   3. Очистите кэш браузера (Ctrl+Shift+Delete)');
}

debug().catch(err => {
  console.error('❌ Ошибка:', err.message);
});
