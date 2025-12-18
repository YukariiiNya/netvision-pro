/**
 * Сервис синхронизации устройств между Zabbix и приложением
 * Обеспечивает двустороннюю синхронизацию данных
 */

import { Equipment, EquipmentType, EquipmentStatus } from '../types';
import { zabbixApi } from './zabbixApi';

interface ZabbixHost {
  hostid: string;
  host: string;
  name: string;
  status: string;
  interfaces: Array<{
    ip: string;
    port: string;
  }>;
  tags: Array<{
    tag: string;
    value: string;
  }>;
  inventory?: {
    name?: string;
    type?: string;
    location?: string;
    serialno_a?: string;
    model?: string;
  };
}

class ZabbixSyncService {
  private syncInterval: number = 60000; // 60 секунд
  private syncTimer: NodeJS.Timeout | null = null;
  private isSyncing: boolean = false;

  /**
   * Маппинг типов устройств Zabbix -> Equipment
   */
  private typeMapping: Record<string, EquipmentType> = {
    'switch': EquipmentType.SWITCH,
    'router': EquipmentType.ROUTER,
    'server': EquipmentType.SERVER,
    'printer': EquipmentType.PRINTER,
    'computer': EquipmentType.COMPUTER,
  };

  /**
   * Маппинг статусов Zabbix -> Equipment
   */
  private statusMapping: Record<string, EquipmentStatus> = {
    '0': EquipmentStatus.OK,        // Enabled
    '1': EquipmentStatus.OFFLINE,   // Disabled
    '2': EquipmentStatus.MAINTENANCE,
  };

  /**
   * Запуск автоматической синхронизации
   */
  startAutoSync(intervalMs: number = 60000): void {
    this.syncInterval = intervalMs;
    
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
    }

    console.log(`🔄 Автосинхронизация запущена (интервал: ${intervalMs / 1000}с)`);
    
    // Первая синхронизация сразу
    this.syncFromZabbix();

    // Периодическая синхронизация
    this.syncTimer = setInterval(() => {
      this.syncFromZabbix();
    }, this.syncInterval);
  }

  /**
   * Остановка автоматической синхронизации
   */
  stopAutoSync(): void {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
      console.log('⏸️  Автосинхронизация остановлена');
    }
  }

  /**
   * Синхронизация из Zabbix в приложение
   */
  async syncFromZabbix(): Promise<Equipment[]> {
    if (this.isSyncing) {
      console.log('⏳ Синхронизация уже выполняется...');
      return [];
    }

    this.isSyncing = true;
    console.log('🔄 Начало синхронизации из Zabbix...');

    try {
      // Получаем все хосты из Zabbix
      const hosts = await zabbixApi.getAllHosts();
      
      if (!hosts || hosts.length === 0) {
        console.log('ℹ️  Нет устройств в Zabbix');
        return [];
      }

      // Конвертируем хосты Zabbix в Equipment
      const equipment: Equipment[] = hosts.map(host => this.convertZabbixHostToEquipment(host));

      console.log(`✅ Синхронизировано ${equipment.length} устройств из Zabbix`);
      
      this.isSyncing = false;
      return equipment;
    } catch (error) {
      console.error('❌ Ошибка синхронизации из Zabbix:', error);
      this.isSyncing = false;
      return [];
    }
  }

  /**
   * Синхронизация из приложения в Zabbix
   */
  async syncToZabbix(equipment: Equipment): Promise<boolean> {
    try {
      console.log(`🔄 Синхронизация устройства ${equipment.name} в Zabbix...`);

      // Если у устройства есть zabbix_hostid, обновляем
      if (equipment.zabbix_hostid) {
        await this.updateZabbixHost(equipment);
      } else {
        // Иначе создаем новый хост
        const hostId = await this.createZabbixHost(equipment);
        equipment.zabbix_hostid = hostId;
      }

      console.log(`✅ Устройство ${equipment.name} синхронизировано в Zabbix`);
      return true;
    } catch (error) {
      console.error(`❌ Ошибка синхронизации устройства ${equipment.name}:`, error);
      return false;
    }
  }

  /**
   * Создание хоста в Zabbix
   */
  private async createZabbixHost(equipment: Equipment): Promise<string> {
    const tags = this.generateTagsFromEquipment(equipment);
    
    const hostData = {
      host: equipment.name,
      name: equipment.name,
      interfaces: [
        {
          type: 1, // Agent
          main: 1,
          useip: 1,
          ip: equipment.ip_address,
          dns: '',
          port: '10050'
        }
      ],
      groups: [{ groupid: await this.getGroupIdForType(equipment.type) }],
      tags: tags,
      inventory_mode: 1,
      inventory: {
        name: equipment.name,
        type: equipment.type,
        location: equipment.location,
        serialno_a: equipment.details?.serial || '',
        model: equipment.details?.model || ''
      }
    };

    const result = await zabbixApi.createHost(hostData);
    return result.hostids[0];
  }

  /**
   * Обновление хоста в Zabbix
   */
  private async updateZabbixHost(equipment: Equipment): Promise<void> {
    const tags = this.generateTagsFromEquipment(equipment);

    const hostData = {
      hostid: equipment.zabbix_hostid,
      name: equipment.name,
      tags: tags,
      inventory: {
        name: equipment.name,
        type: equipment.type,
        location: equipment.location,
        serialno_a: equipment.details?.serial || '',
        model: equipment.details?.model || ''
      }
    };

    await zabbixApi.updateHost(hostData);
  }

  /**
   * Удаление хоста из Zabbix
   */
  async deleteFromZabbix(hostId: string): Promise<boolean> {
    try {
      await zabbixApi.deleteHost(hostId);
      console.log(`✅ Устройство удалено из Zabbix (ID: ${hostId})`);
      return true;
    } catch (error) {
      console.error(`❌ Ошибка удаления устройства из Zabbix:`, error);
      return false;
    }
  }

  /**
   * Конвертация хоста Zabbix в Equipment
   */
  private convertZabbixHostToEquipment(host: ZabbixHost): Equipment {
    // Определяем тип устройства из тегов
    const typeTag = host.tags?.find(t => t.tag === 'Type');
    const type = typeTag ? this.typeMapping[typeTag.value.toLowerCase()] || EquipmentType.SERVER : EquipmentType.SERVER;

    // Определяем локацию из тегов или inventory
    const locationTag = host.tags?.find(t => t.tag === 'Location');
    const location = locationTag?.value || host.inventory?.location || 'Неизвестно';

    // Определяем инвентарный номер
    const invTag = host.tags?.find(t => t.tag === 'InventoryNumber');
    const inventoryNumber = invTag?.value || host.hostid;

    // IP адрес
    const ip = host.interfaces?.[0]?.ip || '0.0.0.0';

    // Статус
    const status = this.statusMapping[host.status] || EquipmentStatus.OK;

    return {
      id: `eq-${host.hostid}`,
      name: host.name || host.host,
      inventory_number: inventoryNumber,
      type: type,
      location: location,
      ip_address: ip,
      zabbix_hostid: host.hostid,
      status: status,
      metrics: {
        cpu: 0,
        memory: 0,
        latency: 0,
        uptime: 0,
        temperature: 0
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

  /**
   * Генерация тегов для Zabbix из Equipment
   */
  private generateTagsFromEquipment(equipment: Equipment): Array<{ tag: string; value: string }> {
    const tags = [
      { tag: 'Type', value: equipment.type },
      { tag: 'Location', value: equipment.location },
      { tag: 'InventoryNumber', value: equipment.inventory_number },
      { tag: 'Status', value: equipment.status }
    ];

    // Добавляем критичность на основе статуса
    if (equipment.status === EquipmentStatus.CRITICAL) {
      tags.push({ tag: 'Criticality', value: 'High' });
    } else if (equipment.status === EquipmentStatus.WARNING) {
      tags.push({ tag: 'Criticality', value: 'Medium' });
    } else {
      tags.push({ tag: 'Criticality', value: 'Low' });
    }

    return tags;
  }

  /**
   * Получение ID группы для типа устройства
   */
  private async getGroupIdForType(type: EquipmentType): Promise<string> {
    const groupNames: Record<EquipmentType, string> = {
      [EquipmentType.SWITCH]: 'Switches',
      [EquipmentType.ROUTER]: 'Routers',
      [EquipmentType.SERVER]: 'Servers',
      [EquipmentType.PRINTER]: 'Printers',
      [EquipmentType.COMPUTER]: 'Computers'
    };

    const groupName = groupNames[type] || 'Other';
    
    try {
      const groups = await zabbixApi.getHostGroups(groupName);
      if (groups && groups.length > 0) {
        return groups[0].groupid;
      }

      // Если группа не найдена, создаем
      const result = await zabbixApi.createHostGroup(groupName);
      return result.groupids[0];
    } catch (error) {
      console.error(`Ошибка получения группы ${groupName}:`, error);
      return '2'; // Fallback to default group
    }
  }

  /**
   * Получение статистики синхронизации
   */
  getSyncStats(): { isRunning: boolean; interval: number; lastSync: string } {
    return {
      isRunning: this.syncTimer !== null,
      interval: this.syncInterval,
      lastSync: new Date().toISOString()
    };
  }
}

// Экспорт singleton
export const zabbixSync = new ZabbixSyncService();
