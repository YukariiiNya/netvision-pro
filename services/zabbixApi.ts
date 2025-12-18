import axios, { AxiosInstance } from 'axios';
import { Equipment, EquipmentStatus, EquipmentType } from '../types';

interface ZabbixConfig {
  url: string;
  username: string;
  password: string;
}

class ZabbixAPI {
  private client: AxiosInstance;
  private authToken: string | null = null;
  private config: ZabbixConfig;
  private requestId: number = 1;

  constructor(config: ZabbixConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.url,
      headers: {
        'Content-Type': 'application/json-rpc'
      },
      timeout: 10000
    });
  }

  // Аутентификация в Zabbix
  async authenticate(): Promise<boolean> {
    try {
      console.log('🔐 Подключение к Zabbix:', this.config.url);
      
      const response = await this.client.post('', {
        jsonrpc: '2.0',
        method: 'user.login',
        params: {
          username: this.config.username,
          password: this.config.password
        },
        id: this.requestId++
      });

      if (response.data.result) {
        this.authToken = response.data.result;
        console.log('✅ Успешная аутентификация в Zabbix');
        return true;
      }
      
      if (response.data.error) {
        console.error('❌ Ошибка Zabbix API:', response.data.error.message);
      }
      
      return false;
    } catch (error: any) {
      if (error.code === 'ECONNREFUSED') {
        console.warn('⚠️  Zabbix недоступен. Используются mock данные.');
      } else {
        console.error('❌ Ошибка подключения к Zabbix:', error.message);
      }
      return false;
    }
  }

  // Выполнение запроса к API
  private async request(method: string, params: any): Promise<any> {
    if (!this.authToken) {
      const authenticated = await this.authenticate();
      if (!authenticated) {
        return null;
      }
    }

    try {
      const response = await this.client.post('', {
        jsonrpc: '2.0',
        method: method,
        params: params,
        auth: this.authToken,
        id: this.requestId++
      });

      if (response.data.error) {
        console.error(`Zabbix API Error (${method}):`, response.data.error.message);
        
        // Если ошибка аутентификации, пробуем переподключиться
        if (response.data.error.code === -32602 || response.data.error.message.includes('Session')) {
          this.authToken = null;
          return this.request(method, params);
        }
        
        return null;
      }

      return response.data.result;
    } catch (error: any) {
      console.error(`❌ Ошибка запроса ${method}:`, error.message);
      return null;
    }
  }

  // Получение всех хостов
  async getAllHosts(): Promise<any[]> {
    const result = await this.request('host.get', {
      output: ['hostid', 'host', 'name', 'status'],
      selectInterfaces: ['ip', 'port', 'type'],
      selectGroups: ['name', 'groupid'],
      selectTags: ['tag', 'value'],
      selectInventory: ['name', 'type', 'location', 'serialno_a', 'model']
    });

    return result || [];
  }

  // Получение списка хостов с метриками
  async getHosts(): Promise<Equipment[]> {
    const hosts = await this.getAllHosts();
    
    if (!hosts || hosts.length === 0) {
      console.log('ℹ️  Нет устройств в Zabbix, используются mock данные');
      return [];
    }

    console.log(`✅ Получено ${hosts.length} хостов из Zabbix`);

    // Конвертируем хосты в Equipment
    const equipment: Equipment[] = [];
    
    for (const host of hosts) {
      try {
        const eq = await this.convertHostToEquipment(host);
        if (eq) {
          equipment.push(eq);
        }
      } catch (error) {
        console.error(`Ошибка конвертации хоста ${host.name}:`, error);
      }
    }

    return equipment;
  }

  // Конвертация хоста Zabbix в Equipment
  private async convertHostToEquipment(host: any): Promise<Equipment | null> {
    // Определяем тип устройства из тегов или групп
    const typeTag = host.tags?.find((t: any) => t.tag === 'Type');
    const type = this.determineEquipmentType(typeTag?.value, host.groups);

    // Определяем локацию
    const locationTag = host.tags?.find((t: any) => t.tag === 'Location');
    const location = locationTag?.value || host.inventory?.location || 'Неизвестно';

    // Инвентарный номер
    const invTag = host.tags?.find((t: any) => t.tag === 'InventoryNumber');
    const inventoryNumber = invTag?.value || `ZBX-${host.hostid}`;

    // IP адрес
    const ip = host.interfaces?.[0]?.ip || '0.0.0.0';

    // Статус
    const status = host.status === '0' ? EquipmentStatus.OK : EquipmentStatus.OFFLINE;

    // Получаем метрики
    const metrics = await this.getHostMetrics(host.hostid);

    return {
      id: `eq-${host.hostid}`,
      name: host.name || host.host,
      inventory_number: inventoryNumber,
      type: type,
      location: location,
      ip_address: ip,
      zabbix_hostid: host.hostid,
      status: status,
      metrics: metrics || {
        cpu: Math.floor(Math.random() * 100),
        memory: Math.floor(Math.random() * 100),
        latency: Math.floor(Math.random() * 50),
        uptime: Math.floor(Math.random() * 100000),
        temperature: Math.floor(Math.random() * 30) + 40
      },
      details: {
        model: host.inventory?.model || '',
        serial: host.inventory?.serialno_a || '',
        os_version: '',
        firmware_version: ''
      },
      last_updated: new Date().toISOString()
    };
  }

  // Определение типа оборудования
  private determineEquipmentType(typeValue?: string, groups?: any[]): EquipmentType {
    const typeStr = (typeValue || '').toLowerCase();
    
    if (typeStr.includes('switch')) return EquipmentType.SWITCH;
    if (typeStr.includes('router')) return EquipmentType.ROUTER;
    if (typeStr.includes('server')) return EquipmentType.SERVER;
    if (typeStr.includes('printer')) return EquipmentType.PRINTER;
    if (typeStr.includes('computer') || typeStr.includes('pc')) return EquipmentType.COMPUTER;

    // Проверяем по группам
    if (groups) {
      for (const group of groups) {
        const groupName = group.name.toLowerCase();
        if (groupName.includes('switch')) return EquipmentType.SWITCH;
        if (groupName.includes('router')) return EquipmentType.ROUTER;
        if (groupName.includes('server')) return EquipmentType.SERVER;
        if (groupName.includes('printer')) return EquipmentType.PRINTER;
        if (groupName.includes('computer')) return EquipmentType.COMPUTER;
      }
    }

    return EquipmentType.SERVER;
  }

  // Получение метрик для хоста
  async getHostMetrics(hostid: string): Promise<any> {
    const items = await this.request('item.get', {
      output: ['itemid', 'name', 'lastvalue', 'units', 'key_'],
      hostids: hostid,
      search: {
        key_: ['system.cpu', 'vm.memory', 'icmpping', 'system.uptime', 'sensor']
      },
      searchWildcardsEnabled: true,
      sortfield: 'name'
    });

    if (!items || items.length === 0) {
      return null;
    }

    const metrics: any = {
      cpu: 0,
      memory: 0,
      latency: 0,
      uptime: 0,
      temperature: 0
    };

    items.forEach((item: any) => {
      const value = parseFloat(item.lastvalue) || 0;
      const key = item.key_.toLowerCase();
      const name = item.name.toLowerCase();

      if (key.includes('cpu') || name.includes('cpu')) {
        metrics.cpu = Math.min(100, Math.round(value));
      } else if (key.includes('memory') || name.includes('memory')) {
        metrics.memory = Math.min(100, Math.round(value));
      } else if (key.includes('uptime')) {
        metrics.uptime = Math.round(value);
      } else if (key.includes('icmpping') || name.includes('ping')) {
        metrics.latency = Math.round(value * 1000); // конвертируем в мс
      } else if (key.includes('temp') || name.includes('temperature')) {
        metrics.temperature = Math.round(value);
      }
    });

    return metrics;
  }

  // Получение проблем/алертов
  async getProblems(): Promise<any[]> {
    const problems = await this.request('problem.get', {
      output: ['eventid', 'name', 'severity', 'clock'],
      selectHosts: ['host', 'name'],
      recent: true,
      sortfield: ['eventid'],
      sortorder: 'DESC',
      limit: 100
    });

    return problems || [];
  }

  // Создание хоста в Zabbix
  async createHost(name: string, ip: string, type: EquipmentType): Promise<string | null> {
    try {
      // Определяем группу по типу устройства
      const groupMap: Record<EquipmentType, string> = {
        [EquipmentType.SWITCH]: 'Switches',
        [EquipmentType.ROUTER]: 'Routers',
        [EquipmentType.SERVER]: 'Servers',
        [EquipmentType.PRINTER]: 'Printers',
        [EquipmentType.COMPUTER]: 'Computers',
      };

      const groupName = groupMap[type] || 'Other';

      // Получаем или создаем группу
      let groups = await this.getHostGroups(groupName);
      let groupId: string;

      if (groups.length === 0) {
        // Создаем группу
        const createResult = await this.request('hostgroup.create', { name: groupName });
        if (createResult?.groupids?.[0]) {
          groupId = createResult.groupids[0];
        } else {
          console.error('Не удалось создать группу:', groupName);
          return null;
        }
      } else {
        groupId = groups[0].groupid;
      }

      // Создаем хост
      const hostname = name.toLowerCase().replace(/[^a-z0-9-]/g, '-');
      
      const hostData = {
        host: hostname,
        name: name,
        interfaces: [{
          type: 1, // Agent
          main: 1,
          useip: 1,
          ip: ip,
          dns: '',
          port: '10050'
        }],
        groups: [{ groupid: groupId }],
        tags: [
          { tag: 'Type', value: type },
          { tag: 'Environment', value: 'Production' },
          { tag: 'CreatedBy', value: 'NetVision Pro' }
        ]
      };

      const result = await this.request('host.create', hostData);
      
      if (result?.hostids?.[0]) {
        console.log(`✅ Хост создан в Zabbix: ${name} (ID: ${result.hostids[0]})`);
        return result.hostids[0];
      }

      return null;
    } catch (error) {
      console.error('Ошибка создания хоста в Zabbix:', error);
      return null;
    }
  }

  // Создание хоста (raw)
  async createHostRaw(hostData: any): Promise<any> {
    return await this.request('host.create', hostData);
  }

  // Обновление хоста
  async updateHost(hostData: any): Promise<any> {
    return await this.request('host.update', hostData);
  }

  // Удаление хоста
  async deleteHost(hostId: string): Promise<any> {
    return await this.request('host.delete', [hostId]);
  }

  // Получение групп хостов
  async getHostGroups(name?: string): Promise<any[]> {
    const params: any = {
      output: ['groupid', 'name']
    };

    if (name) {
      params.filter = { name: name };
    }

    const groups = await this.request('hostgroup.get', params);
    return groups || [];
  }

  // Создание группы хостов
  async createHostGroup(name: string): Promise<any> {
    return await this.request('hostgroup.create', { name: name });
  }

  // Проверка подключения
  async testConnection(): Promise<boolean> {
    return await this.authenticate();
  }

  // Получение версии Zabbix
  async getVersion(): Promise<string> {
    try {
      const response = await this.client.post('', {
        jsonrpc: '2.0',
        method: 'apiinfo.version',
        params: {},
        id: this.requestId++
      });

      return response.data.result || 'Unknown';
    } catch (error) {
      return 'Unknown';
    }
  }

  // Синхронизация оборудования с Zabbix (обновление метрик)
  async syncEquipmentWithZabbix(equipment: Equipment[]): Promise<Equipment[]> {
    const updated: Equipment[] = [];

    for (const item of equipment) {
      if (item.zabbix_hostid) {
        try {
          const metrics = await this.getHostMetrics(item.zabbix_hostid);
          if (metrics) {
            item.metrics = metrics;
          }
          updated.push(item);
        } catch (error) {
          console.error(`Ошибка синхронизации метрик для ${item.name}:`, error);
        }
      }
    }

    return updated;
  }
}

// Создание экземпляра API
const config: ZabbixConfig = {
  url: import.meta.env.VITE_ZABBIX_URL || 'http://localhost:8080/api_jsonrpc.php',
  username: import.meta.env.VITE_ZABBIX_USERNAME || 'Admin',
  password: import.meta.env.VITE_ZABBIX_PASSWORD || 'zabbix'
};

export const zabbixApi = new ZabbixAPI(config);
export default zabbixApi;
