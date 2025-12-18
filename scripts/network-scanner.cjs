#!/usr/bin/env node

/**
 * Сканер сети для автоматического обнаружения устройств
 * Использует ping и SNMP для обнаружения активных хостов
 */

const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

// Конфигурация
const NETWORK_RANGE = process.env.NETWORK_RANGE || '192.168.1.0/24';
const SCAN_TIMEOUT = 1000; // мс

/**
 * Парсинг CIDR нотации
 */
function parseCIDR(cidr) {
  const [ip, bits] = cidr.split('/');
  const mask = ~(2 ** (32 - parseInt(bits)) - 1);
  const ipNum = ip.split('.').reduce((acc, octet) => (acc << 8) + parseInt(octet), 0);
  
  const start = (ipNum & mask) >>> 0;
  const end = (start | ~mask) >>> 0;
  
  return { start, end };
}

/**
 * Конвертация числа в IP
 */
function numToIP(num) {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255
  ].join('.');
}

/**
 * Ping устройства
 */
async function pingHost(ip) {
  try {
    const isWindows = process.platform === 'win32';
    const pingCmd = isWindows 
      ? `ping -n 1 -w ${SCAN_TIMEOUT} ${ip}`
      : `ping -c 1 -W 1 ${ip}`;
    
    await execPromise(pingCmd);
    return true;
  } catch {
    return false;
  }
}

/**
 * Получение MAC адреса (Windows)
 */
async function getMacAddress(ip) {
  try {
    const { stdout } = await execPromise(`arp -a ${ip}`);
    const match = stdout.match(/([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})/);
    return match ? match[0] : null;
  } catch {
    return null;
  }
}

/**
 * Определение типа устройства по MAC
 */
function guessDeviceType(mac, ip) {
  if (!mac) return 'unknown';
  
  const prefix = mac.substring(0, 8).toUpperCase();
  
  // Известные производители
  const vendors = {
    '00:50:56': 'VMware Virtual',
    '00:0C:29': 'VMware Virtual',
    '08:00:27': 'VirtualBox',
    '00:15:5D': 'Hyper-V',
    '00:1B:21': 'Cisco',
    '00:23:04': 'Cisco',
    'D4:6D:6D': 'Cisco',
    '00:1E:13': 'HP',
    '00:24:81': 'HP',
    '00:14:22': 'Dell',
    '00:1A:A0': 'Dell',
  };
  
  for (const [prefix, vendor] of Object.entries(vendors)) {
    if (mac.startsWith(prefix)) {
      if (vendor.includes('Cisco')) return 'router';
      if (vendor.includes('HP') || vendor.includes('Dell')) return 'server';
      return 'computer';
    }
  }
  
  // Определение по IP диапазону
  const lastOctet = parseInt(ip.split('.')[3]);
  if (lastOctet < 10) return 'router';
  if (lastOctet < 50) return 'server';
  if (lastOctet < 100) return 'switch';
  
  return 'computer';
}

/**
 * Сканирование сети
 */
async function scanNetwork() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║        Сканирование локальной сети                     ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');
  console.log(`📡 Диапазон сканирования: ${NETWORK_RANGE}\n`);

  const { start, end } = parseCIDR(NETWORK_RANGE);
  const totalHosts = end - start - 1; // Исключаем network и broadcast
  
  console.log(`🔍 Сканирование ${totalHosts} хостов...\n`);

  const devices = [];
  const batchSize = 50; // Сканируем по 50 хостов одновременно
  
  for (let i = start + 1; i < end; i += batchSize) {
    const batch = [];
    
    for (let j = i; j < Math.min(i + batchSize, end); j++) {
      const ip = numToIP(j);
      batch.push(
        pingHost(ip).then(async (isAlive) => {
          if (isAlive) {
            const mac = await getMacAddress(ip);
            const type = guessDeviceType(mac, ip);
            
            const device = {
              ip,
              mac: mac || 'Unknown',
              type,
              hostname: `device-${ip.split('.').pop()}`,
              status: 'active',
              discovered_at: new Date().toISOString()
            };
            
            console.log(`✅ Найдено: ${ip} | MAC: ${mac || 'N/A'} | Тип: ${type}`);
            return device;
          }
          return null;
        })
      );
    }
    
    const results = await Promise.all(batch);
    devices.push(...results.filter(d => d !== null));
    
    // Прогресс
    const scanned = Math.min(i + batchSize - start, totalHosts);
    const progress = ((scanned / totalHosts) * 100).toFixed(1);
    process.stdout.write(`\r⏳ Прогресс: ${progress}% (${scanned}/${totalHosts})`);
  }
  
  console.log('\n\n╔════════════════════════════════════════════════════════╗');
  console.log('║                  РЕЗУЛЬТАТЫ СКАНИРОВАНИЯ               ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');
  
  console.log(`📊 Всего найдено устройств: ${devices.length}\n`);
  
  // Группировка по типам
  const byType = devices.reduce((acc, device) => {
    acc[device.type] = (acc[device.type] || 0) + 1;
    return acc;
  }, {});
  
  console.log('📈 Распределение по типам:');
  Object.entries(byType).forEach(([type, count]) => {
    console.log(`   ${type.padEnd(15)}: ${count}`);
  });
  
  // Сохранение результатов
  const fs = require('fs');
  const outputFile = 'discovered-devices.json';
  fs.writeFileSync(outputFile, JSON.stringify(devices, null, 2));
  
  console.log(`\n💾 Результаты сохранены в: ${outputFile}`);
  console.log('\n💡 Используйте эти данные для импорта в Zabbix');
  
  return devices;
}

// Запуск
if (require.main === module) {
  scanNetwork().catch(console.error);
}

module.exports = { scanNetwork };
