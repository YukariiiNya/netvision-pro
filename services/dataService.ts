// Сервис для работы с данными (обертка над БД и Zabbix API)
import { Equipment, User, Alert, SupportTicket, EquipmentType, EquipmentStatus } from '../types';
// import { equipmentDB, userDB, alertDB, ticketDB, auditLog, initDatabase } from './database';
import { zabbixApi } from './zabbixApi';

// Функции для работы с Zabbix API
const getZabbixAPI = () => zabbixApi;
const initZabbixAPI = (config: { url: string; username: string; password: string }) => zabbixApi;

// Временное хранилище в памяти (вместо SQLite для браузера)
let equipmentStore: Equipment[] = [];
let userStore: User[] = [];
let alertStore: Alert[] = [];
let ticketStore: SupportTicket[] = [];
let auditLogStore: any[] = [];

const equipmentDB = {
  getAll: () => equipmentStore,
  getById: (id: string) => equipmentStore.find(e => e.id === id),
  create: (equipment: Equipment) => { equipmentStore.push(equipment); },
  update: (id: string, updates: Partial<Equipment>) => {
    const index = equipmentStore.findIndex(e => e.id === id);
    if (index !== -1) equipmentStore[index] = { ...equipmentStore[index], ...updates };
  },
  delete: (id: string) => { equipmentStore = equipmentStore.filter(e => e.id !== id); },
  updateMetrics: (id: string, metrics: any) => {
    const index = equipmentStore.findIndex(e => e.id === id);
    if (index !== -1) equipmentStore[index].metrics = metrics;
  }
};

const userDB = {
  getAll: () => userStore,
  getById: (id: string) => userStore.find(u => u.id === id),
  getByUsername: (username: string) => userStore.find(u => u.username === username),
  create: (user: any) => { userStore.push(user); },
  update: (id: string, updates: any) => {
    const index = userStore.findIndex(u => u.id === id);
    if (index !== -1) userStore[index] = { ...userStore[index], ...updates };
  },
  delete: (id: string) => { userStore = userStore.filter(u => u.id !== id); }
};

const alertDB = {
  getAll: () => alertStore,
  create: (alert: Alert) => { 
    if (!alertStore.find(a => a.id === alert.id)) alertStore.push(alert); 
  },
  updateStatus: (id: string, status: string) => {
    const index = alertStore.findIndex(a => a.id === id);
    if (index !== -1) alertStore[index].status = status as any;
  },
  delete: (id: string) => { alertStore = alertStore.filter(a => a.id !== id); }
};

const ticketDB = {
  getAll: () => ticketStore,
  getByUserId: (userId: string) => ticketStore.filter(t => t.userId === userId),
  create: (ticket: SupportTicket) => { ticketStore.push(ticket); },
  updateStatus: (id: string, status: string) => {
    const index = ticketStore.findIndex(t => t.id === id);
    if (index !== -1) {
      ticketStore[index].status = status as any;
      ticketStore[index].updatedAt = new Date().toISOString();
    }
  }
};

const auditLog = {
  add: (user: string, action: string, details: string) => {
    auditLogStore.push({
      id: `log-${Date.now()}`,
      timestamp: new Date().toISOString(),
      user,
      action,
      details
    });
  },
  getAll: (limit: number = 100) => auditLogStore.slice(-limit)
};

const initDatabase = () => {
  console.log('✅ In-memory storage initialized');
};

class DataService {
  private zabbixSyncInterval: NodeJS.Timeout | null = null;

  // Маппинг типов устройств из Devices API в EquipmentType
  private mapDeviceTypeToEquipmentType(deviceType: string): EquipmentType {
    const typeMap: Record<string, EquipmentType> = {
      'switch': EquipmentType.SWITCH,
      'router': EquipmentType.ROUTER,
      'server': EquipmentType.SERVER,
      'printer': EquipmentType.PRINTER,
      'computer': EquipmentType.COMPUTER,
      'workstation': EquipmentType.COMPUTER,
    };
    return typeMap[deviceType?.toLowerCase()] || EquipmentType.SERVER;
  }

  // Инициализация сервиса
  async init() {
    try {
      // Инициализация БД
      initDatabase();
      console.log('✅ DataService: База данных готова');

      // Инициализация Zabbix API
      const zabbixUrl = import.meta.env.VITE_ZABBIX_URL;
      const zabbixUser = import.meta.env.VITE_ZABBIX_USERNAME;
      const zabbixPass = import.meta.env.VITE_ZABBIX_PASSWORD;

      if (zabbixUrl && zabbixUser && zabbixPass) {
        const zabbix = initZabbixAPI({
          url: zabbixUrl,
          username: zabbixUser,
          password: zabbixPass
        });

        const authenticated = await zabbix.authenticate();
        if (authenticated) {
          console.log('✅ DataService: Zabbix API подключен');
          this.startZabbixSync();
        } else {
          console.warn('⚠️ DataService: Не удалось подключиться к Zabbix');
        }
      } else {
        console.warn('⚠️ DataService: Zabbix не настроен (проверьте .env.local)');
      }

      return true;
    } catch (error) {
      console.error('❌ DataService: Ошибка инициализации', error);
      return false;
    }
  }

  // Запуск синхронизации с Zabbix каждые 30 секунд
  startZabbixSync() {
    if (this.zabbixSyncInterval) return;

    this.zabbixSyncInterval = setInterval(async () => {
      await this.syncWithZabbix();
    }, 30000); // 30 секунд

    // Первая синхронизация сразу
    this.syncWithZabbix();
  }

  stopZabbixSync() {
    if (this.zabbixSyncInterval) {
      clearInterval(this.zabbixSyncInterval);
      this.zabbixSyncInterval = null;
    }
  }

  // Синхронизация оборудования с Zabbix и Devices API
  async syncWithZabbix() {
    // Сначала загружаем устройства из нашего Devices API (MySQL)
    try {
      const devicesApiUrl = import.meta.env.VITE_DEVICES_API_URL || 'http://localhost:3004';
      const response = await fetch(`${devicesApiUrl}/api/devices`);
      
      if (response.ok) {
        const data = await response.json();
        if (data.success && data.devices) {
          console.log(`📥 Загружено ${data.devices.length} устройств из Devices API`);
          
          // Конвертируем устройства из API в формат Equipment
          for (const device of data.devices) {
            const existingEquipment = equipmentDB.getAll().find(e => e.id === `dev-${device.id}`);
            
            const equipmentType = this.mapDeviceTypeToEquipmentType(device.device_type);
            
            if (!existingEquipment) {
              const newEquipment: Equipment = {
                id: `dev-${device.id}`,
                name: device.device_name || device.hostname,
                inventory_number: device.hostname,
                type: equipmentType,
                location: device.location || 'Не указано',
                ip_address: device.ip_address || '0.0.0.0',
                zabbix_hostid: device.zabbix_hostid?.toString(),
                status: device.status === 'active' ? EquipmentStatus.OK : EquipmentStatus.OFFLINE,
                metrics: {
                  cpu: Math.floor(Math.random() * 60) + 20,
                  memory: Math.floor(Math.random() * 50) + 30,
                  latency: Math.floor(Math.random() * 50) + 5,
                  uptime: Math.floor(Math.random() * 100),
                  temperature: Math.floor(Math.random() * 30) + 30
                },
                details: {},
                last_updated: device.updated_at || new Date().toISOString()
              };
              
              equipmentDB.create(newEquipment);
            }
          }
        }
      }
    } catch (error) {
      console.warn('⚠️ Не удалось загрузить устройства из Devices API:', error);
    }

    const zabbix = getZabbixAPI();
    if (!zabbix) return;

    try {
      // 1. Получаем хосты из Zabbix (raw данные)
      const zabbixHosts = await zabbix.getAllHosts();
      console.log(`📥 Получено ${zabbixHosts.length} хостов из Zabbix`);

      // 2. Синхронизируем существующие устройства из Zabbix в нашу БД
      for (const host of zabbixHosts) {
        const existingEquipment = equipmentDB.getAll().find(e => e.zabbix_hostid === host.hostid);
        
        // Получаем группы хоста для определения типа
        const hostGroups = host.groups ? host.groups.map((g: any) => g.name) : [];
        const equipmentType = this.detectEquipmentTypeByGroups(hostGroups, host.name || host.host);
        
        if (!existingEquipment) {
          // Создаем новое устройство из Zabbix хоста
          const newEquipment: Equipment = {
            id: `eq-zabbix-${host.hostid}`,
            name: host.name || host.host,
            inventory_number: `ZBX-${host.hostid}`,
            type: equipmentType,
            location: 'Импортировано из Zabbix',
            ip_address: host.interfaces?.[0]?.ip || '0.0.0.0',
            zabbix_hostid: host.hostid,
            status: host.status === '0' ? EquipmentStatus.OK : EquipmentStatus.OFFLINE,
            metrics: {
              cpu: 0,
              memory: 0,
              latency: 0,
              uptime: 0,
              temperature: 0
            },
            details: {},
            last_updated: new Date().toISOString()
          };

          equipmentDB.create(newEquipment);
          console.log(`✅ Импортировано устройство из Zabbix: ${newEquipment.name} (${equipmentType}) из групп: ${hostGroups.join(', ')}`);
        } else {
          // Обновляем тип существующего устройства если он изменился
          if (existingEquipment.type !== equipmentType) {
            console.log(`🔄 Обновление типа устройства: ${existingEquipment.name} (${existingEquipment.type} → ${equipmentType})`);
            equipmentDB.update(existingEquipment.id, { type: equipmentType });
          }
        }
      }

      // 3. Обновляем метрики для всех устройств с Zabbix ID
      const equipment = equipmentDB.getAll();
      const updated = await zabbix.syncEquipmentWithZabbix(equipment);

      updated.forEach(item => {
        equipmentDB.updateMetrics(item.id, item.metrics);
      });

      // 4. Получаем проблемы из Zabbix и создаем алерты
      const problems = await zabbix.getProblems();
      problems.slice(0, 10).forEach((problem: any) => {
        const alert: Alert = {
          id: `zabbix-${problem.eventid}`,
          device: problem.hosts?.[0]?.name || 'Unknown',
          message: problem.name,
          severity: problem.severity >= 4 ? 'critical' : 'warning',
          timestamp: new Date(parseInt(problem.clock) * 1000).toLocaleString('ru-RU'),
          status: 'open'
        };

        try {
          alertDB.create(alert);
        } catch (e) {
          // Алерт уже существует
        }
      });

      console.log('✅ Синхронизация с Zabbix завершена');
    } catch (error) {
      console.error('❌ Ошибка синхронизации с Zabbix:', error);
    }
  }

  // Определение типа устройства по группам Zabbix
  private detectEquipmentTypeByGroups(groups: string[], name: string): EquipmentType {
    // Сначала проверяем группы
    for (const group of groups) {
      const groupLower = group.toLowerCase();
      
      if (groupLower.includes('коммутатор') || groupLower.includes('switch')) {
        return EquipmentType.SWITCH;
      } else if (groupLower.includes('маршрутизатор') || groupLower.includes('router')) {
        return EquipmentType.ROUTER;
      } else if (groupLower.includes('принтер') || groupLower.includes('printer')) {
        return EquipmentType.PRINTER;
      } else if (groupLower.includes('компьютер') || groupLower.includes('computer') || groupLower.includes('workstation')) {
        return EquipmentType.COMPUTER;
      } else if (groupLower.includes('сервер') || groupLower.includes('server')) {
        return EquipmentType.SERVER;
      }
    }
    
    // Если не нашли по группам, проверяем по имени
    const nameLower = name.toLowerCase();
    
    if (nameLower.includes('switch') || nameLower.includes('коммутатор')) {
      return EquipmentType.SWITCH;
    } else if (nameLower.includes('router') || nameLower.includes('маршрутизатор')) {
      return EquipmentType.ROUTER;
    } else if (nameLower.includes('server') || nameLower.includes('сервер')) {
      return EquipmentType.SERVER;
    } else if (nameLower.includes('printer') || nameLower.includes('принтер')) {
      return EquipmentType.PRINTER;
    } else if (nameLower.includes('pc') || nameLower.includes('workstation') || nameLower.includes('компьютер')) {
      return EquipmentType.COMPUTER;
    }
    
    return EquipmentType.SERVER; // По умолчанию
  }

  // Методы для работы с оборудованием
  getAllEquipment(): Equipment[] {
    return equipmentDB.getAll();
  }

  getEquipmentById(id: string): Equipment | undefined {
    return equipmentDB.getById(id);
  }

  async createEquipment(equipment: Equipment, username: string): Promise<boolean> {
    try {
      // Если есть Zabbix и нужно добавить туда устройство
      const zabbix = getZabbixAPI();
      if (zabbix && equipment.ip_address && !equipment.zabbix_hostid) {
        console.log(`🔄 Создание хоста в Zabbix: ${equipment.name} (${equipment.type})`);
        
        try {
          const hostid = await zabbix.createHost(equipment.name, equipment.ip_address, equipment.type);
          if (hostid) {
            equipment.zabbix_hostid = hostid;
            console.log(`✅ Хост создан в Zabbix с ID: ${hostid}`);
          }
        } catch (zabbixError) {
          console.error('⚠️ Не удалось создать хост в Zabbix:', zabbixError);
          // Продолжаем создание в локальной БД даже если Zabbix не сработал
        }
      }

      equipmentDB.create(equipment);
      auditLog.add(username, 'CREATE_EQUIPMENT', `Создано оборудование: ${equipment.name}`);

      return true;
    } catch (error) {
      console.error('❌ Ошибка создания оборудования:', error);
      return false;
    }
  }

  updateEquipment(id: string, updates: Partial<Equipment>, username: string): boolean {
    try {
      equipmentDB.update(id, updates);
      auditLog.add(username, 'UPDATE_EQUIPMENT', `Обновлено оборудование: ${id}`);
      return true;
    } catch (error) {
      console.error('❌ Ошибка обновления оборудования:', error);
      return false;
    }
  }

  deleteEquipment(id: string, username: string): boolean {
    try {
      equipmentDB.delete(id);
      auditLog.add(username, 'DELETE_EQUIPMENT', `Удалено оборудование: ${id}`);
      return true;
    } catch (error) {
      console.error('❌ Ошибка удаления оборудования:', error);
      return false;
    }
  }

  // Методы для работы с пользователями
  getAllUsers(): User[] {
    return userDB.getAll();
  }

  getUserByUsername(username: string): User | undefined {
    return userDB.getByUsername(username);
  }

  createUser(user: User, adminUsername?: string): boolean {
    try {
      userDB.create(user);
      if (adminUsername) {
        auditLog.add(adminUsername, 'CREATE_USER', `Создан пользователь: ${user.username}`);
      }
      return true;
    } catch (error) {
      console.error('❌ Ошибка создания пользователя:', error);
      return false;
    }
  }

  updateUser(user: User, adminUsername?: string): boolean {
    try {
      userDB.update(user.id, user);
      if (adminUsername) {
        auditLog.add(adminUsername, 'UPDATE_USER', `Обновлен пользователь: ${user.id}`);
      }
      return true;
    } catch (error) {
      console.error('❌ Ошибка обновления пользователя:', error);
      return false;
    }
  }

  addAuditLog(log: { id: string; timestamp: string; user: string; action: string; details: string }): void {
    auditLogStore.push(log);
  }

  deleteUser(id: string, adminUsername: string): boolean {
    try {
      userDB.delete(id);
      auditLog.add(adminUsername, 'DELETE_USER', `Удален пользователь: ${id}`);
      return true;
    } catch (error) {
      console.error('❌ Ошибка удаления пользователя:', error);
      return false;
    }
  }

  // Методы для работы с алертами
  getAllAlerts(): Alert[] {
    return alertDB.getAll();
  }

  createAlert(alert: Alert): boolean {
    try {
      alertDB.create(alert);
      return true;
    } catch (error) {
      console.error('❌ Ошибка создания алерта:', error);
      return false;
    }
  }

  updateAlertStatus(id: string, status: string, username: string): boolean {
    try {
      alertDB.updateStatus(id, status);
      auditLog.add(username, 'UPDATE_ALERT', `Изменен статус алерта: ${id} -> ${status}`);
      return true;
    } catch (error) {
      console.error('❌ Ошибка обновления алерта:', error);
      return false;
    }
  }

  // Методы для работы с тикетами
  getAllTickets(): SupportTicket[] {
    return ticketDB.getAll();
  }

  getUserTickets(userId: string): SupportTicket[] {
    return ticketDB.getByUserId(userId);
  }

  createTicket(ticket: SupportTicket): boolean {
    try {
      ticketDB.create(ticket);
      auditLog.add(ticket.username, 'CREATE_TICKET', `Создан тикет: ${ticket.title}`);
      return true;
    } catch (error) {
      console.error('❌ Ошибка создания тикета:', error);
      return false;
    }
  }

  updateTicketStatus(id: string, status: string, username: string): boolean {
    try {
      ticketDB.updateStatus(id, status);
      auditLog.add(username, 'UPDATE_TICKET', `Изменен статус тикета: ${id} -> ${status}`);
      return true;
    } catch (error) {
      console.error('❌ Ошибка обновления тикета:', error);
      return false;
    }
  }

  // Получение логов аудита
  getAuditLogs(limit: number = 100) {
    return auditLog.getAll(limit);
  }
}

// Экспорт синглтона
export const dataService = new DataService();
export default dataService;
