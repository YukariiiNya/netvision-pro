#!/usr/bin/env node

/**
 * Скрипт для массового добавления устройств в Zabbix
 * Создает по 100 устройств каждой категории с тегами
 */

const https = require('https');
const http = require('http');

// Конфигурация Zabbix
const ZABBIX_URL = process.env.ZABBIX_URL || 'http://zabbix-web:8080/api_jsonrpc.php';
const ZABBIX_USER = process.env.ZABBIX_USER || 'Admin';
const ZABBIX_PASSWORD = process.env.ZABBIX_PASSWORD || 'zabbix';

// Категории устройств
const DEVICE_CATEGORIES = {
  switch: { count: 100, template: 'Linux by Zabbix agent', group: 'Switches' },
  router: { count: 100, template: 'Linux by Zabbix agent', group: 'Routers' },
  server: { count: 100, template: 'Linux by Zabbix agent', group: 'Servers' },
  printer: { count: 100, template: 'Linux by Zabbix agent', group: 'Printers' },
  computer: { count: 100, template: 'Linux by Zabbix agent', group: 'Computers' }
};

// Локации для распределения устройств
const LOCATIONS = [
  'Серверная 1', 'Серверная 2', 'ЦОД А', 'ЦОД Б',
  'Офис 1 этаж', 'Офис 2 этаж', 'Офис 3 этаж',
  'Склад', 'Производство', 'Администрация'
];

let authToken = null;
let requestId = 1;

// Функция для выполнения Zabbix API запросов
async function zabbixRequest(method, params) {
  return new Promise((resolve, reject) => {
    const requestData = {
      jsonrpc: '2.0',
      method: method,
      params: params,
      id: requestId++
    };
    
    const data = JSON.stringify(requestData);

    const url = new URL(ZABBIX_URL);
    const headers = {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    };

    // Добавляем auth токен в заголовок для Zabbix 7.x
    if (authToken && method !== 'user.login') {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const options = {
      hostname: url.hostname,
      port: url.port || (url.protocol === 'https:' ? 443 : 80),
      path: url.pathname,
      method: 'POST',
      headers: headers
    };

    const client = url.protocol === 'https:' ? https : http;
    
    const req = client.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => body += chunk);
      res.on('end', () => {
        try {
          const response = JSON.parse(body);
          if (response.error) {
            reject(new Error(`Zabbix API Error: ${response.error.message} (${response.error.data})`));
          } else {
            resolve(response.result);
          }
        } catch (e) {
          reject(new Error(`Failed to parse response: ${e.message}`));
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

// Аутентификация в Zabbix
async function authenticate() {
  console.log('🔐 Аутентификация в Zabbix...');
  try {
    authToken = await zabbixRequest('user.login', {
      username: ZABBIX_USER,
      password: ZABBIX_PASSWORD
    });
    console.log('✅ Успешная аутентификация');
    return true;
  } catch (error) {
    console.error('❌ Ошибка аутентификации:', error.message);
    return false;
  }
}

// Получить или создать группу хостов
async function getOrCreateHostGroup(groupName) {
  try {
    // Проверяем существование группы
    const groups = await zabbixRequest('hostgroup.get', {
      filter: { name: groupName }
    });

    if (groups.length > 0) {
      return groups[0].groupid;
    }

    // Создаем новую группу
    const result = await zabbixRequest('hostgroup.create', {
      name: groupName
    });
    
    console.log(`✅ Создана группа: ${groupName}`);
    return result.groupids[0];
  } catch (error) {
    console.error(`❌ Ошибка при работе с группой ${groupName}:`, error.message);
    throw error;
  }
}

// Получить ID шаблона
async function getTemplateId(templateName) {
  try {
    const templates = await zabbixRequest('template.get', {
      filter: { host: templateName }
    });

    if (templates.length > 0) {
      return templates[0].templateid;
    }

    // Если шаблон не найден, используем базовый
    console.warn(`⚠️  Шаблон ${templateName} не найден, используем Template OS Linux`);
    const fallback = await zabbixRequest('template.get', {
      filter: { host: 'Template OS Linux' }
    });

    return fallback.length > 0 ? fallback[0].templateid : null;
  } catch (error) {
    console.error(`❌ Ошибка получения шаблона:`, error.message);
    return null;
  }
}

// Генерация IP адреса
function generateIP(category, index) {
  const subnets = {
    switch: '192.168.1',
    router: '10.0.0',
    server: '10.0.10',
    printer: '192.168.5',
    computer: '192.168.10'
  };
  
  const subnet = subnets[category] || '192.168.100';
  const lastOctet = (index % 254) + 1;
  return `${subnet}.${lastOctet}`;
}

// Генерация инвентарного номера
function generateInventoryNumber(category, index) {
  const prefixes = {
    switch: 'SW',
    router: 'RT',
    server: 'SRV',
    printer: 'PRT',
    computer: 'PC'
  };
  
  const prefix = prefixes[category] || 'DEV';
  return `${prefix}-${String(index).padStart(4, '0')}`;
}

// Создание хоста в Zabbix
async function createHost(name, ip, groupId, templateId, tags) {
  try {
    const hostData = {
      host: name,
      interfaces: [
        {
          type: 1, // Agent
          main: 1,
          useip: 1,
          ip: ip,
          dns: '',
          port: '10050'
        }
      ],
      groups: [{ groupid: groupId }],
      tags: tags,
      inventory_mode: 1,
      inventory: {
        name: name,
        type: tags.find(t => t.tag === 'Type')?.value || 'Unknown',
        location: tags.find(t => t.tag === 'Location')?.value || 'Unknown'
      }
    };

    if (templateId) {
      hostData.templates = [{ templateid: templateId }];
    }

    const result = await zabbixRequest('host.create', hostData);
    return result.hostids[0];
  } catch (error) {
    // Если хост уже существует, получаем его ID
    if (error.message.includes('already exists')) {
      const hosts = await zabbixRequest('host.get', {
        filter: { host: name }
      });
      return hosts.length > 0 ? hosts[0].hostid : null;
    }
    throw error;
  }
}

// Создание устройств определенной категории
async function createDevicesForCategory(category, config) {
  console.log(`\n📦 Создание ${config.count} устройств категории: ${category.toUpperCase()}`);
  
  const groupId = await getOrCreateHostGroup(config.group);
  const templateId = await getTemplateId(config.template);
  
  const created = [];
  const errors = [];

  for (let i = 1; i <= config.count; i++) {
    const name = `${category}-${String(i).padStart(3, '0')}`;
    const ip = generateIP(category, i);
    const inventoryNum = generateInventoryNumber(category, i);
    const location = LOCATIONS[i % LOCATIONS.length];

    const tags = [
      { tag: 'Type', value: category },
      { tag: 'Location', value: location },
      { tag: 'InventoryNumber', value: inventoryNum },
      { tag: 'Environment', value: i <= 20 ? 'Production' : 'Development' },
      { tag: 'Criticality', value: i <= 10 ? 'High' : i <= 50 ? 'Medium' : 'Low' }
    ];

    try {
      const hostId = await createHost(name, ip, groupId, templateId, tags);
      created.push({ name, hostId, ip });
      
      if (i % 10 === 0) {
        console.log(`  ✅ Создано ${i}/${config.count} устройств...`);
      }
    } catch (error) {
      errors.push({ name, error: error.message });
      if (errors.length <= 5) {
        console.error(`  ❌ Ошибка создания ${name}:`, error.message);
      }
    }

    // Небольшая задержка чтобы не перегружать API
    if (i % 10 === 0) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }

  console.log(`✅ Категория ${category}: создано ${created.length} из ${config.count}`);
  if (errors.length > 0) {
    console.log(`⚠️  Ошибок: ${errors.length}`);
  }

  return { created, errors };
}

// Главная функция
async function main() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║   Массовое добавление устройств в Zabbix              ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  // Аутентификация
  const authenticated = await authenticate();
  if (!authenticated) {
    console.error('❌ Не удалось аутентифицироваться. Проверьте учетные данные.');
    process.exit(1);
  }

  const startTime = Date.now();
  const results = {};

  // Создаем устройства для каждой категории
  for (const [category, config] of Object.entries(DEVICE_CATEGORIES)) {
    try {
      results[category] = await createDevicesForCategory(category, config);
    } catch (error) {
      console.error(`❌ Критическая ошибка для категории ${category}:`, error.message);
      results[category] = { created: [], errors: [{ error: error.message }] };
    }
  }

  const endTime = Date.now();
  const duration = ((endTime - startTime) / 1000).toFixed(2);

  // Итоговая статистика
  console.log('\n╔════════════════════════════════════════════════════════╗');
  console.log('║                  ИТОГОВАЯ СТАТИСТИКА                   ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  let totalCreated = 0;
  let totalErrors = 0;

  for (const [category, result] of Object.entries(results)) {
    const created = result.created.length;
    const errors = result.errors.length;
    totalCreated += created;
    totalErrors += errors;

    console.log(`${category.toUpperCase().padEnd(12)} | Создано: ${String(created).padStart(3)} | Ошибок: ${errors}`);
  }

  console.log('\n' + '─'.repeat(56));
  console.log(`ВСЕГО           | Создано: ${String(totalCreated).padStart(3)} | Ошибок: ${totalErrors}`);
  console.log(`Время выполнения: ${duration} секунд`);
  console.log('\n✅ Скрипт завершен!');
  console.log('\n💡 Устройства доступны в Zabbix: http://localhost:8080');
  console.log('💡 Все устройства имеют теги для фильтрации и группировки');
}

// Запуск
main().catch(error => {
  console.error('\n❌ Критическая ошибка:', error);
  process.exit(1);
});
