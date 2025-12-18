/**
 * Devices Service - интеграция с Devices API
 * Работает с единой базой данных устройств (Zabbix + MySQL)
 */

export interface Device {
  id: number;
  zabbix_hostid: string;
  hostname: string;
  device_name: string;
  device_type: string;
  ip_address: string;
  port: number;
  status: 'active' | 'inactive' | 'maintenance' | 'disabled';
  availability: number;
  zabbix_status: string;
  last_seen?: string;
  created_at: string;
  updated_at: string;
  synced_at: string;
  
  // Extended info (если загружено)
  location?: string;
  inventory_number?: string;
  serial_number?: string;
  manufacturer?: string;
  model?: string;
  notes?: string;
  responsible_person?: string;
  department?: string;
}

export interface DeviceStats {
  total: number;
  byType: Array<{ device_type: string; count: number }>;
  byStatus: Array<{ status: string; count: number }>;
}

export interface SyncResult {
  success: boolean;
  synced?: number;
  created?: number;
  updated?: number;
  error?: string;
}

class DevicesService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = import.meta.env.VITE_DEVICES_API_URL || 'http://localhost:3004';
  }

  /**
   * Получить все устройства
   */
  async getDevices(filters?: {
    type?: string;
    status?: string;
    search?: string;
  }): Promise<Device[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.type) params.append('type', filters.type);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.search) params.append('search', filters.search);

      const url = `${this.baseUrl}/api/devices${params.toString() ? '?' + params.toString() : ''}`;
      const response = await fetch(url);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch devices');
      }

      return data.devices;
    } catch (error) {
      console.error('Error fetching devices:', error);
      throw error;
    }
  }

  /**
   * Получить устройство по ID
   */
  async getDevice(id: number): Promise<Device> {
    try {
      const response = await fetch(`${this.baseUrl}/api/devices/${id}`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Device not found');
      }

      return data.device;
    } catch (error) {
      console.error('Error fetching device:', error);
      throw error;
    }
  }

  /**
   * Обновить расширенную информацию об устройстве
   */
  async updateDeviceExtended(id: number, extendedInfo: {
    location?: string;
    inventory_number?: string;
    serial_number?: string;
    manufacturer?: string;
    model?: string;
    notes?: string;
    responsible_person?: string;
    department?: string;
  }): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/api/devices/${id}/extended`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(extendedInfo),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to update device');
      }
    } catch (error) {
      console.error('Error updating device:', error);
      throw error;
    }
  }

  /**
   * Синхронизировать устройства из Zabbix
   */
  async syncDevices(): Promise<SyncResult> {
    try {
      const response = await fetch(`${this.baseUrl}/api/devices/sync`, {
        method: 'POST',
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Error syncing devices:', error);
      return { success: false, error: error instanceof Error ? error.message : 'Unknown error' };
    }
  }

  /**
   * Получить статистику устройств
   */
  async getStats(): Promise<DeviceStats> {
    try {
      const response = await fetch(`${this.baseUrl}/api/devices/stats`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch stats');
      }

      return data.stats;
    } catch (error) {
      console.error('Error fetching stats:', error);
      throw error;
    }
  }

  /**
   * Проверка здоровья API
   */
  async healthCheck(): Promise<{ mysql: string; zabbix: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/api/health`);
      const data = await response.json();

      if (!data.success) {
        throw new Error('API unhealthy');
      }

      return { mysql: data.mysql, zabbix: data.zabbix };
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  }

  /**
   * Получить устройства по типу
   */
  async getDevicesByType(type: string): Promise<Device[]> {
    return this.getDevices({ type });
  }

  /**
   * Поиск устройств
   */
  async searchDevices(query: string): Promise<Device[]> {
    return this.getDevices({ search: query });
  }

  /**
   * Создать новое устройство (добавляется в Zabbix и MySQL)
   */
  async createDevice(deviceData: {
    name: string;
    hostname?: string;
    ip_address: string;
    device_type: string;
    location?: string;
    tags?: Array<{ name: string; value: string }>;
    inventory_number?: string;
    serial_number?: string;
    manufacturer?: string;
    model?: string;
    notes?: string;
    responsible_person?: string;
    department?: string;
  }): Promise<Device> {
    try {
      const response = await fetch(`${this.baseUrl}/api/devices`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(deviceData),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to create device');
      }

      return data.device;
    } catch (error) {
      console.error('Error creating device:', error);
      throw error;
    }
  }

  /**
   * Обновить устройство
   */
  async updateDevice(id: number, deviceData: {
    name?: string;
    ip_address?: string;
    device_type?: string;
    location?: string;
    tags?: Array<{ name: string; value: string }>;
  }): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/api/devices/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(deviceData),
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to update device');
      }
    } catch (error) {
      console.error('Error updating device:', error);
      throw error;
    }
  }

  /**
   * Удалить устройство (удаляется из Zabbix и MySQL)
   */
  async deleteDevice(id: number): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/api/devices/${id}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to delete device');
      }
    } catch (error) {
      console.error('Error deleting device:', error);
      throw error;
    }
  }

  /**
   * Получить теги устройства
   */
  async getDeviceTags(id: number): Promise<Array<{ tag_name: string; tag_value: string }>> {
    try {
      const response = await fetch(`${this.baseUrl}/api/devices/${id}/tags`);
      const data = await response.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch tags');
      }

      return data.tags;
    } catch (error) {
      console.error('Error fetching device tags:', error);
      throw error;
    }
  }
}

// Export singleton
export const devicesService = new DevicesService();
