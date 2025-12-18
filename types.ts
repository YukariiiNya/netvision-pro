
export enum EquipmentType {
  SWITCH = 'switch',
  ROUTER = 'router',
  SERVER = 'server',
  PRINTER = 'printer',
  COMPUTER = 'computer'
}

export enum EquipmentStatus {
  OK = 'ok',
  WARNING = 'warning',
  CRITICAL = 'critical',
  MAINTENANCE = 'maintenance',
  OFFLINE = 'offline'
}

export interface Equipment {
  id: string;
  name: string;
  inventory_number: string;
  type: EquipmentType;
  location: string;
  ip_address: string;
  zabbix_hostid: string | null;
  status: EquipmentStatus;
  metrics: {
    cpu: number;
    memory: number;
    latency: number;
    uptime: number;
    temperature: number;
    // Printer specific
    toner_black?: number;
    toner_cyan?: number;
    toner_magenta?: number;
    toner_yellow?: number;
    // Computer specific
    disk_usage?: number;
  };
  details?: {
    os_version?: string;
    firmware_version?: string;
    model?: string;
    serial?: string;
  };
  owner?: string;
  documents?: string[];
  last_updated: string;
}

export interface Port {
  id: string;
  name: string;
  status: 'up' | 'down';
  admin_status: 'up' | 'down'; // Configured status
  speed: '100M' | '1G' | '10G' | '40G';
  type: 'copper' | 'fiber';
  errors: number;
  mac: string;
  vlan: string;
  connectedTo?: string;
  poe_status?: 'on' | 'off' | 'fault';
}

export interface DeviceLog {
  id: string;
  timestamp: string;
  severity: 'info' | 'warning' | 'critical';
  source: 'syslog' | 'snmp' | 'zabbix';
  message: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
}

export interface User {
  id: string;
  username: string;
  email: string;
  password?: string;
  role: 'admin' | 'operator' | 'viewer' | 'user';
  status: 'active' | 'inactive';
  lastActive: string;
  token?: string;
  isLDAPUser?: boolean; // True if user authenticated via LDAP
  ldapGroups?: string[]; // LDAP groups the user belongs to
  fullName?: string; // Full name from LDAP (cn)
}

export interface Alert {
  id: string;
  device: string;
  message: string;
  severity: 'critical' | 'warning' | 'info';
  timestamp: string;
  status: 'open' | 'acknowledged' | 'resolved';
}

export interface ChartDataPoint {
  time: string;
  value: number;
  category: string;
}

export interface Recommendation {
  id: string;
  severity: 'critical' | 'warning' | 'info';
  category: 'performance' | 'security' | 'hardware';
  message: string;
  action: string;
}

export interface TopologyNode {
  id: string;
  x: number;
  y: number;
  type: EquipmentType;
  name: string;
  status: EquipmentStatus;
}

export interface TopologyLink {
  source: string;
  target: string;
}

// Support System Types
export type TicketSeverity = 'low' | 'medium' | 'high';
export type TicketStatus = 'new' | 'in_progress' | 'resolved';

export interface SupportTicket {
  id: string;
  userId: string;
  username: string;
  deviceId: string;
  deviceName: string;
  title: string;
  description: string;
  configSnapshot?: string;
  severity: TicketSeverity;
  status: TicketStatus;
  createdAt: string;
  updatedAt: string;
}
