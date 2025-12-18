// Скрипт для создания групп устройств в Zabbix
const axios = require('axios');

const ZABBIX_URL = 'http://localhost:8080/api_jsonrpc.php';
const USERNAME = 'Admin';
const PASSWORD = 'zabbix';

let authToken = null;

// Группы для создания
const DEVICE_GROUPS = [
  'Коммутаторы',
  'Маршрутизаторы', 
  'Серверы',
  'Принтеры',
  'Компьютеры'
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

async function getExistingGroups() {
  try {
    const response = await axios.post(ZABBIX_URL, {
      jsonrpc: '2.0',
      method: 'hostgroup.get',
      params: {
        output: ['groupid', 'name']
      },
      id: 2
    }, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    return response.data.result || [];
  } catch (error) {
    console.error('❌ Ошибка получения групп:', error.message);
    return [];
  }
}

async function createGroup(groupName) {
  try {
    const response = await axios.post(ZABBIX_URL, {
      jsonrpc: '2.0',
      method: 'hostgroup.create',
      params: {
        name: groupName
      },
      id: 3
    }, {
      headers: {
        'Authorization': `Bearer ${authToken}`
      }
    });

    if (response.data.result && response.data.result.groupids) {
      return response.data.result.groupids[0];
    } else if (response.data.error) {
      // Группа уже существует
      if (response.data.error.data && response.data.error.data.includes('already exists')) {
        return 'exists';
      }
      console.error(`   ⚠️ ${response.data.error.data}`);
    }
    return null;
  } catch (error) {
    console.error(`   ❌ Ошибка: ${error.message}`);
    return null;
  }
}

async function main() {
  console.log('🚀 Настройка групп устройств в Zabbix\n');
  
  const authenticated = await authenticate();
  if (!authenticated) {
    console.log('❌ Не удалось подключиться к Zabbix');
    return;
  }

  // Получаем существующие группы
  console.log('📋 Проверка существующих групп...');
  const existingGroups = await getExistingGroups();
  console.log(`   Найдено групп: ${existingGroups.length}\n`);

  // Создаем группы для типов устройств
  console.log('📁 Создание групп для типов устройств:\n');
  
  const createdGroups = {};
  
  for (const groupName of DEVICE_GROUPS) {
    const existing = existingGroups.find(g => g.name === groupName);
    
    if (existing) {
      console.log(`✓ ${groupName} - уже существует (ID: ${existing.groupid})`);
      createdGroups[groupName] = existing.groupid;
    } else {
      const groupId = await createGroup(groupName);
      if (groupId && groupId !== 'exists') {
        console.log(`✅ ${groupName} - создана (ID: ${groupId})`);
        createdGroups[groupName] = groupId;
      } else if (groupId === 'exists') {
        console.log(`✓ ${groupName} - уже существует`);
      } else {
        console.log(`❌ ${groupName} - ошибка создания`);
      }
    }
  }

  console.log('\n✅ Настройка завершена!');
  console.log('\n📊 Созданные группы:');
  Object.entries(createdGroups).forEach(([name, id]) => {
    console.log(`   ${name}: ${id}`);
  });

  console.log('\n💡 Теперь устройства будут добавляться в соответствующие группы:');
  console.log('   • Коммутаторы → группа "Коммутаторы"');
  console.log('   • Маршрутизаторы → группа "Маршрутизаторы"');
  console.log('   • Серверы → группа "Серверы"');
  console.log('   • Принтеры → группа "Принтеры"');
  console.log('   • Компьютеры → группа "Компьютеры"');
}

main();
