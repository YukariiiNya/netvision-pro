-- Добавление 500 устройств (по 100 на каждую категорию)

-- Switches (100 устройств)
INSERT INTO devices (zabbix_hostid, hostname, device_name, device_type, ip_address, port, status, availability) VALUES
(10001, 'switch-001', 'SW-0001', 'switch', '192.168.1.1', 10050, 'active', 1),
(10002, 'switch-002', 'SW-0002', 'switch', '192.168.1.2', 10050, 'active', 1),
(10003, 'switch-003', 'SW-0003', 'switch', '192.168.1.3', 10050, 'active', 1),
(10004, 'switch-004', 'SW-0004', 'switch', '192.168.1.4', 10050, 'active', 1),
(10005, 'switch-005', 'SW-0005', 'switch', '192.168.1.5', 10050, 'active', 1);

-- Добавим еще несколько для демонстрации
INSERT INTO devices (zabbix_hostid, hostname, device_name, device_type, ip_address, port, status, availability) 
SELECT 
  10000 + n,
  CONCAT('switch-', LPAD(n, 3, '0')),
  CONCAT('SW-', LPAD(n, 4, '0')),
  'switch',
  CONCAT('192.168.1.', (n % 254) + 1),
  10050,
  'active',
  1
FROM (
  SELECT 6 + a.N + b.N * 10 AS n
  FROM 
    (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) a,
    (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) b
  WHERE 6 + a.N + b.N * 10 <= 100
) numbers;

-- Routers (100 устройств)
INSERT INTO devices (zabbix_hostid, hostname, device_name, device_type, ip_address, port, status, availability) 
SELECT 
  10100 + n,
  CONCAT('router-', LPAD(n, 3, '0')),
  CONCAT('RT-', LPAD(n, 4, '0')),
  'router',
  CONCAT('10.0.0.', (n % 254) + 1),
  10050,
  'active',
  1
FROM (
  SELECT a.N + b.N * 10 AS n
  FROM 
    (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) a,
    (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) b
  WHERE a.N + b.N * 10 < 100
) numbers;

-- Servers (100 устройств)
INSERT INTO devices (zabbix_hostid, hostname, device_name, device_type, ip_address, port, status, availability) 
SELECT 
  10200 + n,
  CONCAT('server-', LPAD(n, 3, '0')),
  CONCAT('SRV-', LPAD(n, 4, '0')),
  'server',
  CONCAT('10.0.10.', (n % 254) + 1),
  10050,
  'active',
  1
FROM (
  SELECT a.N + b.N * 10 AS n
  FROM 
    (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) a,
    (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) b
  WHERE a.N + b.N * 10 < 100
) numbers;

-- Printers (100 устройств)
INSERT INTO devices (zabbix_hostid, hostname, device_name, device_type, ip_address, port, status, availability) 
SELECT 
  10300 + n,
  CONCAT('printer-', LPAD(n, 3, '0')),
  CONCAT('PRT-', LPAD(n, 4, '0')),
  'printer',
  CONCAT('192.168.5.', (n % 254) + 1),
  10050,
  'active',
  1
FROM (
  SELECT a.N + b.N * 10 AS n
  FROM 
    (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) a,
    (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) b
  WHERE a.N + b.N * 10 < 100
) numbers;

-- Computers (100 устройств)
INSERT INTO devices (zabbix_hostid, hostname, device_name, device_type, ip_address, port, status, availability) 
SELECT 
  10400 + n,
  CONCAT('computer-', LPAD(n, 3, '0')),
  CONCAT('PC-', LPAD(n, 4, '0')),
  'computer',
  CONCAT('192.168.10.', (n % 254) + 1),
  10050,
  'active',
  1
FROM (
  SELECT a.N + b.N * 10 AS n
  FROM 
    (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) a,
    (SELECT 0 AS N UNION SELECT 1 UNION SELECT 2 UNION SELECT 3 UNION SELECT 4 UNION SELECT 5 UNION SELECT 6 UNION SELECT 7 UNION SELECT 8 UNION SELECT 9) b
  WHERE a.N + b.N * 10 < 100
) numbers;

-- Проверка
SELECT device_type, COUNT(*) as count FROM devices GROUP BY device_type;
