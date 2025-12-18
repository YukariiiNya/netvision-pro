#!/usr/bin/env node

/**
 * Генератор отчетов о состоянии сети и устройств
 */

const fs = require('fs');
const path = require('path');

async function generateReport() {
  console.log('╔════════════════════════════════════════════════════════╗');
  console.log('║          Генерация отчета о системе                    ║');
  console.log('╚════════════════════════════════════════════════════════╝\n');

  const report = {
    generated_at: new Date().toISOString(),
    system_info: {},
    containers: [],
    network: {},
    recommendations: []
  };

  // Информация о системе
  console.log('📊 Сбор информации о системе...');
  report.system_info = {
    platform: process.platform,
    node_version: process.version,
    uptime: process.uptime(),
    memory: {
      total: Math.round(require('os').totalmem() / 1024 / 1024 / 1024) + ' GB',
      free: Math.round(require('os').freemem() / 1024 / 1024 / 1024) + ' GB'
    }
  };

  // Проверка контейнеров
  console.log('🐳 Проверка Docker контейнеров...');
  const { exec } = require('child_process');
  const util = require('util');
  const execPromise = util.promisify(exec);

  try {
    const { stdout } = await execPromise('docker ps --format "{{.Names}}\t{{.Status}}\t{{.Ports}}"');
    const containers = stdout.trim().split('\n').map(line => {
      const [name, status, ports] = line.split('\t');
      return { name, status, ports };
    });
    report.containers = containers;
    
    console.log(`   ✅ Найдено ${containers.length} контейнеров`);
  } catch (error) {
    console.log('   ❌ Ошибка при проверке контейнеров');
    report.recommendations.push('Проверьте, запущен ли Docker');
  }

  // Проверка сети
  console.log('🌐 Проверка сетевых подключений...');
  try {
    const { stdout } = await execPromise('docker network ls --format "{{.Name}}\t{{.Driver}}"');
    const networks = stdout.trim().split('\n').map(line => {
      const [name, driver] = line.split('\t');
      return { name, driver };
    });
    report.network.networks = networks;
  } catch (error) {
    console.log('   ❌ Ошибка при проверке сети');
  }

  // Рекомендации
  console.log('💡 Формирование рекомендаций...');
  
  // Проверка на запущенные контейнеры
  const requiredContainers = ['netvision-mysql', 'netvision-zabbix-server', 'netvision-app'];
  const runningContainers = report.containers.map(c => c.name);
  
  requiredContainers.forEach(required => {
    if (!runningContainers.includes(required)) {
      report.recommendations.push(`Контейнер ${required} не запущен. Запустите его командой: docker-compose up -d`);
    }
  });

  // Проверка памяти
  const freeMemGB = parseInt(report.system_info.memory.free);
  if (freeMemGB < 2) {
    report.recommendations.push('Мало свободной памяти (< 2GB). Рекомендуется освободить ресурсы.');
  }

  // Генерация HTML отчета
  console.log('\n📄 Создание HTML отчета...');
  const html = generateHTML(report);
  
  const reportDir = 'reports';
  if (!fs.existsSync(reportDir)) {
    fs.mkdirSync(reportDir);
  }
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const filename = path.join(reportDir, `system-report-${timestamp}.html`);
  
  fs.writeFileSync(filename, html);
  
  console.log(`\n✅ Отчет создан: ${filename}`);
  console.log('\n💡 Откройте файл в браузере для просмотра');
  
  return filename;
}

function generateHTML(report) {
  return `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Отчет о системе NetVision Pro</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            padding: 40px 20px;
            color: #333;
        }
        .container {
            max-width: 1200px;
            margin: 0 auto;
            background: white;
            border-radius: 20px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            overflow: hidden;
        }
        .header {
            background: linear-gradient(135deg, #DC2626 0%, #991b1b 100%);
            color: white;
            padding: 40px;
            text-align: center;
        }
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        .header p {
            opacity: 0.9;
            font-size: 1.1em;
        }
        .content {
            padding: 40px;
        }
        .section {
            margin-bottom: 40px;
        }
        .section h2 {
            color: #DC2626;
            font-size: 1.8em;
            margin-bottom: 20px;
            padding-bottom: 10px;
            border-bottom: 3px solid #DC2626;
        }
        .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 20px;
            margin-top: 20px;
        }
        .info-card {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 10px;
            border-left: 4px solid #DC2626;
        }
        .info-card h3 {
            color: #666;
            font-size: 0.9em;
            text-transform: uppercase;
            margin-bottom: 10px;
        }
        .info-card p {
            font-size: 1.5em;
            font-weight: bold;
            color: #333;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }
        th, td {
            padding: 15px;
            text-align: left;
            border-bottom: 1px solid #e0e0e0;
        }
        th {
            background: #f8f9fa;
            font-weight: 600;
            color: #DC2626;
        }
        tr:hover {
            background: #f8f9fa;
        }
        .status-badge {
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 0.85em;
            font-weight: 600;
        }
        .status-running {
            background: #d1fae5;
            color: #065f46;
        }
        .status-stopped {
            background: #fee2e2;
            color: #991b1b;
        }
        .recommendations {
            background: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 20px;
            border-radius: 10px;
            margin-top: 20px;
        }
        .recommendations h3 {
            color: #856404;
            margin-bottom: 15px;
        }
        .recommendations ul {
            list-style: none;
        }
        .recommendations li {
            padding: 10px 0;
            padding-left: 25px;
            position: relative;
        }
        .recommendations li:before {
            content: "⚠️";
            position: absolute;
            left: 0;
        }
        .footer {
            background: #f8f9fa;
            padding: 20px;
            text-align: center;
            color: #666;
            font-size: 0.9em;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>🏥 NetVision Pro</h1>
            <p>Отчет о состоянии системы мониторинга</p>
            <p style="margin-top: 10px; font-size: 0.9em;">Сгенерирован: ${new Date(report.generated_at).toLocaleString('ru-RU')}</p>
        </div>
        
        <div class="content">
            <div class="section">
                <h2>📊 Информация о системе</h2>
                <div class="info-grid">
                    <div class="info-card">
                        <h3>Платформа</h3>
                        <p>${report.system_info.platform}</p>
                    </div>
                    <div class="info-card">
                        <h3>Node.js версия</h3>
                        <p>${report.system_info.node_version}</p>
                    </div>
                    <div class="info-card">
                        <h3>Всего памяти</h3>
                        <p>${report.system_info.memory.total}</p>
                    </div>
                    <div class="info-card">
                        <h3>Свободно памяти</h3>
                        <p>${report.system_info.memory.free}</p>
                    </div>
                </div>
            </div>

            <div class="section">
                <h2>🐳 Docker контейнеры</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Название</th>
                            <th>Статус</th>
                            <th>Порты</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${report.containers.map(c => `
                            <tr>
                                <td><strong>${c.name}</strong></td>
                                <td><span class="status-badge ${c.status.includes('Up') ? 'status-running' : 'status-stopped'}">${c.status}</span></td>
                                <td>${c.ports || '-'}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            ${report.recommendations.length > 0 ? `
            <div class="section">
                <h2>💡 Рекомендации</h2>
                <div class="recommendations">
                    <h3>Обнаружены следующие проблемы:</h3>
                    <ul>
                        ${report.recommendations.map(r => `<li>${r}</li>`).join('')}
                    </ul>
                </div>
            </div>
            ` : ''}
        </div>

        <div class="footer">
            <p>NetVision Pro - Система мониторинга медицинского оборудования РЖД</p>
            <p style="margin-top: 5px;">© 2024 Все права защищены</p>
        </div>
    </div>
</body>
</html>`;
}

// Запуск
if (require.main === module) {
  generateReport().catch(console.error);
}

module.exports = { generateReport };
