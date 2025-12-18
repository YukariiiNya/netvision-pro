
import { Equipment, EquipmentType, EquipmentStatus, AuditLog, User, Alert, Port, DeviceLog, Recommendation, TopologyNode, TopologyLink, SupportTicket } from '../types';

export const INITIAL_EQUIPMENT: Equipment[] = [
  {
    id: 'eq-001',
    name: 'Core-Switch-A',
    inventory_number: 'INV-1001',
    type: EquipmentType.SWITCH,
    location: 'Серверная 1',
    ip_address: '192.168.1.1',
    zabbix_hostid: '10101',
    status: EquipmentStatus.OK,
    metrics: { cpu: 12, memory: 45, latency: 2, uptime: 154000, temperature: 42 },
    details: { model: 'Cisco Catalyst 9500', firmware_version: '17.3.4', serial: 'FDO23410X' },
    owner: 'Отдел Сетей',
    documents: ['datasheet.pdf', 'config_backup_v2.cfg'],
    last_updated: new Date().toISOString()
  },
  {
    id: 'eq-002',
    name: 'Core-Switch-B',
    inventory_number: 'INV-1002',
    type: EquipmentType.SWITCH,
    location: 'Серверная 1',
    ip_address: '192.168.1.2',
    zabbix_hostid: '10102',
    status: EquipmentStatus.OK,
    metrics: { cpu: 15, memory: 48, latency: 2, uptime: 154000, temperature: 43 },
    details: { model: 'Cisco Catalyst 9500', firmware_version: '17.3.4', serial: 'FDO23410Y' },
    last_updated: new Date().toISOString()
  },
  {
    id: 'eq-003',
    name: 'Edge-Router-01',
    inventory_number: 'INV-2001',
    type: EquipmentType.ROUTER,
    location: 'Кроссовая 2 этаж',
    ip_address: '10.0.0.1',
    zabbix_hostid: '20101',
    status: EquipmentStatus.WARNING,
    metrics: { cpu: 78, memory: 60, latency: 45, uptime: 8400, temperature: 65 },
    details: { model: 'Cisco ISR 4451', firmware_version: '16.12.5', serial: 'FGL21458Z' },
    last_updated: new Date().toISOString()
  },
  {
    id: 'eq-004',
    name: 'prod-db-master',
    inventory_number: 'INV-3001',
    type: EquipmentType.SERVER,
    location: 'ЦОД А',
    ip_address: '10.0.10.50',
    zabbix_hostid: '30101',
    status: EquipmentStatus.CRITICAL,
    metrics: { cpu: 98, memory: 92, latency: 120, uptime: 1200, temperature: 80, disk_usage: 88 },
    details: { model: 'Dell PowerEdge R740', os_version: 'Ubuntu 22.04 LTS', serial: 'JYH456' },
    last_updated: new Date().toISOString()
  },
  {
    id: 'eq-005',
    name: 'prod-web-01',
    inventory_number: 'INV-3002',
    type: EquipmentType.SERVER,
    location: 'ЦОД А',
    ip_address: '192.168.1.101',
    zabbix_hostid: '30102',
    status: EquipmentStatus.OK,
    metrics: { cpu: 30, memory: 55, latency: 10, uptime: 45000, temperature: 50, disk_usage: 45 },
    details: { model: 'Dell PowerEdge R640', os_version: 'Ubuntu 22.04 LTS', serial: 'KLI789' },
    last_updated: new Date().toISOString()
  },
  // Printers
  {
    id: 'eq-009',
    name: 'Office-MFP-HQ',
    inventory_number: 'INV-4001',
    type: EquipmentType.PRINTER,
    location: 'Администрация 2 эт.',
    ip_address: '192.168.5.10',
    zabbix_hostid: '40101',
    status: EquipmentStatus.OK,
    metrics: { 
      cpu: 5, memory: 20, latency: 5, uptime: 120000, temperature: 35,
      toner_black: 45, toner_cyan: 80, toner_magenta: 12, toner_yellow: 75 
    },
    details: { model: 'HP LaserJet Managed E62655', firmware_version: '2503245_004562', serial: 'CNB123456' },
    last_updated: new Date().toISOString()
  },
  {
    id: 'eq-010',
    name: 'Warehouse-Label-P1',
    inventory_number: 'INV-4002',
    type: EquipmentType.PRINTER,
    location: 'Склад Логистики',
    ip_address: '192.168.5.55',
    zabbix_hostid: '40102',
    status: EquipmentStatus.WARNING,
    metrics: { 
      cpu: 2, memory: 15, latency: 12, uptime: 4000, temperature: 40,
      toner_black: 5
    },
    details: { model: 'Zebra ZT411', firmware_version: 'V92.21.04Z', serial: 'ZBR998877' },
    last_updated: new Date().toISOString()
  },
  // Computers
  {
    id: 'eq-011',
    name: 'WS-Finance-01',
    inventory_number: 'INV-5001',
    type: EquipmentType.COMPUTER,
    location: 'Бухгалтерия',
    ip_address: '192.168.10.24',
    zabbix_hostid: '50101',
    status: EquipmentStatus.OK,
    metrics: { cpu: 15, memory: 60, latency: 1, uptime: 28800, temperature: 45, disk_usage: 30 },
    details: { model: 'Lenovo ThinkCentre M70q', os_version: 'Windows 11 Pro', serial: 'MJ0DS2' },
    last_updated: new Date().toISOString()
  },
  {
    id: 'eq-012',
    name: 'WS-Dev-05',
    inventory_number: 'INV-5002',
    type: EquipmentType.COMPUTER,
    location: 'Отдел Разработки',
    ip_address: '192.168.10.88',
    zabbix_hostid: '50102',
    status: EquipmentStatus.OFFLINE,
    metrics: { cpu: 0, memory: 0, latency: 0, uptime: 0, temperature: 0 },
    details: { model: 'Dell Precision 3660', os_version: 'Windows 11 Pro', serial: '8H2J9K1' },
    last_updated: new Date().toISOString()
  }
];

export const MOCK_USERS: User[] = [
  { 
    id: '1', 
    username: 'Роман Иванович', 
    email: 'roman.ivanovich@netvision.com', 
    password: 'admin123',
    role: 'admin', 
    status: 'active', 
    lastActive: 'Только что',
    fullName: 'Роман Иванович'
  },
  { 
    id: '2', 
    username: 'Анна Петрова', 
    email: 'anna.petrova@netvision.com', 
    password: 'user123',
    role: 'operator', 
    status: 'active', 
    lastActive: '5 мин назад',
    fullName: 'Анна Петрова'
  },
  { 
    id: '3', 
    username: 'Дмитрий Сидоров', 
    email: 'dmitry.sidorov@netvision.com', 
    password: 'user123',
    role: 'viewer', 
    status: 'active', 
    lastActive: '1 час назад',
    fullName: 'Дмитрий Сидоров'
  },
  { 
    id: '4', 
    username: 'Елена Смирнова', 
    email: 'elena.smirnova@netvision.com', 
    password: 'user123',
    role: 'user', 
    status: 'active', 
    lastActive: '30 мин назад',
    fullName: 'Елена Смирнова'
  },
  { 
    id: '5', 
    username: 'Игорь Козлов', 
    email: 'igor.kozlov@netvision.com', 
    password: 'admin123',
    role: 'admin', 
    status: 'active', 
    lastActive: '2 часа назад',
    fullName: 'Игорь Козлов'
  },
  // LDAP тестовые пользователи (для демонстрации)
  { 
    id: '6', 
    username: 'ipetrov', 
    email: 'ipetrov@netvision.local', 
    password: 'password123',
    role: 'admin', 
    status: 'active', 
    lastActive: 'Никогда',
    fullName: 'Ivan Petrov',
    isLDAPUser: true,
    ldapGroups: ['cn=admins,ou=groups,dc=netvision,dc=local']
  },
  { 
    id: '7', 
    username: 'msidorova', 
    email: 'msidorova@netvision.local', 
    password: 'password123',
    role: 'operator', 
    status: 'active', 
    lastActive: 'Никогда',
    fullName: 'Maria Sidorova',
    isLDAPUser: true,
    ldapGroups: ['cn=operators,ou=groups,dc=netvision,dc=local']
  },
  { 
    id: '8', 
    username: 'akozlov', 
    email: 'akozlov@netvision.local', 
    password: 'password123',
    role: 'viewer', 
    status: 'active', 
    lastActive: 'Никогда',
    fullName: 'Alex Kozlov',
    isLDAPUser: true,
    ldapGroups: ['cn=viewers,ou=groups,dc=netvision,dc=local']
  },
];

export const MOCK_ALERTS: Alert[] = [
  { id: 'al-1', device: 'Primary Firewall', message: 'Обнаружена высокая потеря пакетов', severity: 'critical', timestamp: '2 мин назад', status: 'open' },
  { id: 'al-2', device: 'Office-MFP-HQ', message: 'Низкий уровень тонера Magenta (< 15%)', severity: 'warning', timestamp: '15 мин назад', status: 'open' },
  { id: 'al-3', device: 'Core-Switch-B', message: 'Порт 24: Link Down', severity: 'warning', timestamp: '1 час назад', status: 'acknowledged' },
  { id: 'al-4', device: 'Warehouse-Label-P1', message: 'Замятие бумаги', severity: 'critical', timestamp: '10 мин назад', status: 'open' },
];

export const MOCK_LOGS: AuditLog[] = [
  { id: 'log-1', timestamp: new Date(Date.now() - 3600000).toISOString(), user: 'admin', action: 'UPDATE', details: 'Обновление прошивки на Core-Switch-A' },
  { id: 'log-2', timestamp: new Date(Date.now() - 7200000).toISOString(), user: 'system', action: 'ALERT', details: 'Высокая задержка на Edge-Router-01' },
];

export const MOCK_TICKETS: SupportTicket[] = [
  {
    id: 'tk-1001',
    userId: '2',
    username: 'jsmith',
    deviceId: 'eq-009',
    deviceName: 'Office-MFP-HQ',
    title: 'Принтер не сканирует в папку',
    description: 'При попытке сканирования выдает ошибку подключения к SMB шаре. Прошу проверить настройки сети.',
    severity: 'medium',
    status: 'new',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'tk-1002',
    userId: '2',
    username: 'jsmith',
    deviceId: 'eq-003',
    deviceName: 'Edge-Router-01',
    title: 'Медленный интернет в офисе',
    description: 'Весь отдел жалуется на низкую скорость загрузки.',
    configSnapshot: 'interface GigabitEthernet0/0\n ip address 10.0.0.1 255.255.255.0\n duplex auto\n speed auto',
    severity: 'high',
    status: 'in_progress',
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    updatedAt: new Date(Date.now() - 43200000).toISOString(),
  }
];

// --- Helpers for Extended Features ---

export const getMockPorts = (deviceId: string, count: number = 24): Port[] => {
  return Array.from({ length: count }).map((_, i) => ({
    id: `port-${deviceId}-${i}`,
    name: `Gi0/0/${i + 1}`,
    status: Math.random() > 0.8 ? 'down' : 'up',
    admin_status: 'up',
    speed: Math.random() > 0.9 ? '10G' : '1G',
    type: i > 20 ? 'fiber' : 'copper',
    errors: Math.random() > 0.95 ? Math.floor(Math.random() * 50) : 0,
    mac: `00:1A:2B:3C:4D:${(10 + i).toString(16).toUpperCase()}`,
    vlan: i < 12 ? '10 (Пользователи)' : '20 (Серверы)',
    connectedTo: Math.random() > 0.8 ? 'Неизвестное устройство' : undefined,
    poe_status: Math.random() > 0.5 ? 'on' : 'off'
  }));
};

export const getMockDeviceLogs = (deviceId: string): DeviceLog[] => {
  const sources: ('syslog' | 'snmp' | 'zabbix')[] = ['syslog', 'snmp', 'zabbix'];
  return Array.from({ length: 15 }).map((_, i) => ({
    id: `dl-${deviceId}-${i}`,
    timestamp: new Date(Date.now() - i * 3600000).toISOString(),
    severity: Math.random() > 0.9 ? 'critical' : Math.random() > 0.7 ? 'warning' : 'info',
    source: sources[Math.floor(Math.random() * sources.length)],
    message: `Событие интерфейса Gi0/0/${Math.floor(Math.random()*24)}. Протокол изменил состояние.`
  }));
};

export const getRecommendations = (device: Equipment): Recommendation[] => {
  const recs: Recommendation[] = [];
  if (device.metrics.cpu > 70) {
    recs.push({
      id: 'rec-1', severity: 'warning', category: 'performance',
      message: 'Обнаружен тренд высокой загрузки CPU.',
      action: 'Проверьте запущенные процессы или настройте балансировку.'
    });
  }
  if (device.type === EquipmentType.PRINTER && (device.metrics.toner_black || 100) < 10) {
    recs.push({
        id: 'rec-p1', severity: 'critical', category: 'hardware',
        message: 'Черный тонер критически низок.',
        action: 'Немедленно замените картридж.'
    });
  }
  recs.push({
    id: 'rec-3', severity: 'info', category: 'security',
    message: 'Доступно обновление прошивки',
    action: 'Запланируйте окно обслуживания для обновления.'
  });
  return recs;
};

// --- Topology Data ---
export const TOPOLOGY_NODES: TopologyNode[] = [
  { id: 'eq-001', name: 'Core-Switch-A', type: EquipmentType.SWITCH, x: 400, y: 100, status: EquipmentStatus.OK },
  { id: 'eq-002', name: 'Core-Switch-B', type: EquipmentType.SWITCH, x: 600, y: 100, status: EquipmentStatus.OK },
  { id: 'eq-003', name: 'Edge-Router-01', type: EquipmentType.ROUTER, x: 500, y: 300, status: EquipmentStatus.WARNING },
  { id: 'eq-004', name: 'DB-Master', type: EquipmentType.SERVER, x: 300, y: 500, status: EquipmentStatus.CRITICAL },
  { id: 'eq-005', name: 'Web-01', type: EquipmentType.SERVER, x: 500, y: 500, status: EquipmentStatus.OK },
  { id: 'eq-009', name: 'Printer-HQ', type: EquipmentType.PRINTER, x: 700, y: 500, status: EquipmentStatus.OK },
];

export const TOPOLOGY_LINKS: TopologyLink[] = [
  { source: 'eq-001', target: 'eq-002' }, 
  { source: 'eq-001', target: 'eq-003' },
  { source: 'eq-002', target: 'eq-003' },
  { source: 'eq-003', target: 'eq-004' },
  { source: 'eq-003', target: 'eq-005' },
  { source: 'eq-002', target: 'eq-009' },
];

// Simulates Zabbix polling new data
export const generateRandomMetrics = (current: Equipment): Equipment => {
  if (current.status === EquipmentStatus.OFFLINE) return current;

  const cpuChange = Math.floor(Math.random() * 10) - 4;
  const memChange = Math.floor(Math.random() * 5) - 2;
  const latChange = Math.floor(Math.random() * 5) - 2;

  let newCpu = Math.max(0, Math.min(100, current.metrics.cpu + cpuChange));
  let newMem = Math.max(0, Math.min(100, current.metrics.memory + memChange));
  let newLat = Math.max(1, current.metrics.latency + latChange);

  let newStatus = current.status; 
  if (current.status !== EquipmentStatus.MAINTENANCE) {
      if (newCpu > 95 || newMem > 98) newStatus = EquipmentStatus.CRITICAL;
      else if (newCpu > 80 || newMem > 90 || newLat > 150) newStatus = EquipmentStatus.WARNING;
      else if (newCpu < 70 && newMem < 80 && newLat < 100) newStatus = EquipmentStatus.OK;
  }

  return {
    ...current,
    status: newStatus,
    last_updated: new Date().toISOString(),
    metrics: {
      ...current.metrics,
      cpu: newCpu,
      memory: newMem,
      latency: newLat,
    }
  };
};
