-- Основная таблица устройств (синхронизируется с Zabbix)
CREATE TABLE IF NOT EXISTS devices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  zabbix_hostid BIGINT NOT NULL,
  hostname VARCHAR(255) NOT NULL,
  device_name VARCHAR(255) NOT NULL,
  device_type VARCHAR(100),
  ip_address VARCHAR(45),
  port INT DEFAULT 10050,
  status ENUM('active', 'inactive', 'maintenance', 'disabled') DEFAULT 'active',
  availability TINYINT DEFAULT 0,
  last_seen TIMESTAMP NULL,
  zabbix_status VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  synced_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unique_zabbix_host (zabbix_hostid),
  UNIQUE KEY unique_hostname (hostname),
  INDEX idx_device_type (device_type),
  INDEX idx_status (status),
  INDEX idx_ip (ip_address)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Расширенная информация об устройствах
CREATE TABLE IF NOT EXISTS devices_extended (
  id INT AUTO_INCREMENT PRIMARY KEY,
  device_id INT NOT NULL,
  location VARCHAR(255),
  inventory_number VARCHAR(100),
  serial_number VARCHAR(100),
  manufacturer VARCHAR(100),
  model VARCHAR(100),
  purchase_date DATE,
  warranty_end DATE,
  responsible_person VARCHAR(255),
  department VARCHAR(255),
  mac_address VARCHAR(17),
  notes TEXT,
  custom_fields JSON,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE,
  UNIQUE KEY unique_device (device_id),
  INDEX idx_location (location),
  INDEX idx_inventory (inventory_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица для истории изменений устройств
CREATE TABLE IF NOT EXISTS devices_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  device_id INT NOT NULL,
  action VARCHAR(50) NOT NULL,
  field_name VARCHAR(100),
  old_value TEXT,
  new_value TEXT,
  changed_by VARCHAR(255),
  changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (device_id) REFERENCES devices_extended(id) ON DELETE CASCADE,
  INDEX idx_device_id (device_id),
  INDEX idx_changed_at (changed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Таблица для категорий устройств
CREATE TABLE IF NOT EXISTS device_categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  color VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Вставка базовых категорий
INSERT INTO device_categories (name, description, icon, color) VALUES
('Медицинское оборудование', 'Медицинские устройства и аппараты', 'medical', '#dc2626'),
('Компьютеры', 'Рабочие станции и ПК', 'computer', '#2563eb'),
('Серверы', 'Серверное оборудование', 'server', '#7c3aed'),
('Сетевое оборудование', 'Коммутаторы, маршрутизаторы', 'network', '#059669'),
('Принтеры', 'Печатающие устройства', 'printer', '#ea580c')
ON DUPLICATE KEY UPDATE description=VALUES(description);
