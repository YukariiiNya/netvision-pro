
import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  BarChart, Bar, XAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, AreaChart, Area, Cell
} from 'recharts';
import { Activity, Plus, Server, Router, Network, AlertTriangle, Settings, ChevronDown, Filter, Printer, Monitor, User as UserIcon, Shield, AlertOctagon, Eye, EyeOff, X, Check } from 'lucide-react';
import { 
  INITIAL_EQUIPMENT, generateRandomMetrics, MOCK_LOGS, MOCK_USERS, MOCK_ALERTS, MOCK_TICKETS,
  getMockPorts, getMockDeviceLogs, getRecommendations, TOPOLOGY_NODES, TOPOLOGY_LINKS 
} from './services/mockData';
import { Equipment, User, EquipmentType, EquipmentStatus, Alert, SupportTicket, TicketStatus } from './types';
import Layout from './components/Layout';
import EquipmentTable from './components/EquipmentTable';
import UserManagement from './components/UserManagement';
import GeminiAnalyst from './components/GeminiAnalyst';
import AIAssistant from './components/AIAssistant';
import ExpandableChart from './components/ExpandableChart';
import EquipmentDetails from './components/EquipmentDetails';
import NetworkTopology from './components/NetworkTopology';
import NotificationSettings from './components/NotificationSettings';
import SupportCenter from './components/SupportCenter';
import AddEquipmentModal from './components/AddEquipmentModal';
import ExportData from './components/ExportData';
import { dataService } from './services/dataService';
import { 
  cardVariants, 
  modalVariants, 
  overlayVariants, 
  buttonVariants, 
  pageVariants 
} from './hooks/useAnimations';
import { NotificationContainer, NotificationType } from './components/Notification';

interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
}

// --- Login Component Redesigned ---
const LoginScreen: React.FC<{ onLogin: (user: User) => void }> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Check LDAP status
  const ldapEnabled = import.meta.env.VITE_LDAP_ENABLED === 'true';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      // Import LDAP auth service dynamically
      const { ldapAuthService } = await import('./services/ldapAuthService');
      
      // Attempt authentication
      const result = await ldapAuthService.login(username, password);
      
      setIsLoading(false);
      
      if (result.success && result.user) {
        onLogin(result.user);
      } else {
        setError(result.error || 'Неверное имя пользователя или пароль');
      }
    } catch (error) {
      setIsLoading(false);
      console.error('Login error:', error);
      setError('Ошибка входа в систему');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-gray-200 flex items-center justify-center p-4 font-sans relative overflow-hidden"
    >
      {/* Subtle background pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(220,38,38,0.1) 35px, rgba(220,38,38,0.1) 70px)',
        }} />
      </div>

      <motion.div 
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="max-w-md w-full bg-white rounded-2xl shadow-2xl p-8 relative z-10 border border-gray-200"
      >
        {/* РЖД Logo */}
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.3 }}
            className="flex justify-center mb-6"
          >
            <img src="/logo.jpg" alt="РЖД-Медицина" className="h-16 w-auto object-contain" />
          </motion.div>
          
          <h2 className="text-2xl font-bold text-gray-800 mb-2" style={{ fontFamily: "'Roboto', 'Arial', sans-serif" }}>Вход в систему</h2>
          <p className="text-gray-500 text-sm">Система мониторинга устройств</p>
          
          {/* LDAP Status Indicator */}
          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-green-50 rounded-full text-xs border border-green-200">
            <div className={`w-2 h-2 rounded-full ${ldapEnabled ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
            <span className="text-green-700 font-medium">
              {ldapEnabled ? 'Локальная аутентификация' : 'Локальная аутентификация'}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Имя пользователя</label>
            <input 
              type="text" 
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-300 focus:bg-white focus:border-[#DC2626] focus:ring-2 focus:ring-red-100 rounded-lg text-sm transition-all outline-none"
              placeholder="Введите логин"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Пароль</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-300 focus:bg-white focus:border-[#DC2626] focus:ring-2 focus:ring-red-100 rounded-lg text-sm transition-all outline-none pr-10"
                placeholder="Введите пароль"
                required
              />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm flex items-center space-x-2"
            >
              <AlertTriangle className="w-4 h-4" />
              <span>{error}</span>
            </motion.div>
          )}

          <motion.button 
            type="submit" 
            disabled={isLoading}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="w-full py-3.5 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold rounded-lg shadow-lg transition-all mt-6 flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
              />
            ) : "Войти в систему"}
          </motion.button>
        </form>

        {!ldapEnabled && (
          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs text-gray-700 font-semibold mb-2">Тестовые учетные записи:</p>
            <div className="space-y-1.5 text-xs">
              <p><span className="font-bold text-[#DC2626]">Админ:</span> Роман Иванович / admin123</p>
              <p><span className="font-bold text-purple-600">Оператор:</span> Анна Петрова / user123</p>
              <p><span className="font-bold text-blue-600">Наблюдатель:</span> Дмитрий Сидоров / user123</p>
            </div>
          </div>
        )}
        
        {ldapEnabled && (
          <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="w-4 h-4 text-green-600" />
              <p className="text-xs text-gray-700 font-semibold">LDAP Аутентификация</p>
            </div>
            <p className="text-xs text-gray-600">
              Используйте корпоративные учетные данные для входа.
              При недоступности LDAP система автоматически переключится на локальную аутентификацию.
            </p>
          </div>
        )}

        <div className="mt-6 text-center text-xs text-gray-400">
          © 2025 РЖД · Медицина. Все права защищены.
        </div>
      </motion.div>
    </motion.div>
  );
};

// --- Reusable Dashboard Card (Matches Screenshot) ---
const DashboardSummaryCard: React.FC<{
  icon: React.ReactNode;
  label: string;
  subLabel: string;
  percent?: string;
  iconBg: string;
  onClick?: () => void;
  index?: number;
}> = ({ icon, label, subLabel, percent, iconBg, onClick, index = 0 }) => (
  <motion.div 
    variants={cardVariants}
    initial="hidden"
    animate="visible"
    whileHover="hover"
    whileTap="tap"
    custom={index}
    onClick={onClick}
    className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm cursor-pointer group flex flex-col justify-between h-36"
  >
    <div className="flex justify-between items-start">
      <motion.div 
        whileHover={{ rotate: [0, -10, 10, -10, 0] }}
        transition={{ duration: 0.5 }}
        className={`p-3 rounded-xl ${iconBg} bg-opacity-10 text-opacity-100`}
      >
        {icon}
      </motion.div>
      {percent && (
        <div className="flex items-center space-x-1">
             <motion.div 
               animate={{ scale: [1, 1.2, 1] }}
               transition={{ duration: 2, repeat: Infinity }}
               className="w-2 h-2 rounded-full bg-green-500"
             />
             <span className="text-xs font-bold text-gray-400">{percent}</span>
        </div>
      )}
    </div>
    <div>
      <h3 className="font-bold text-gray-800 dark:text-white text-lg">{label}</h3>
      <p className="text-sm text-gray-400 dark:text-gray-500 font-medium">{subLabel}</p>
    </div>
  </motion.div>
);

// --- KPI Card ---
const KpiCard: React.FC<{ label: string, value: string, change: string, isNegative?: boolean, index?: number }> = ({ label, value, change, isNegative, index = 0 }) => (
  <motion.div 
    variants={cardVariants}
    initial="hidden"
    animate="visible"
    custom={index}
    whileHover={{ y: -4, boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
    className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm flex flex-col justify-center h-40"
  >
      <p className="text-gray-500 dark:text-gray-400 text-sm font-semibold mb-2">{label}</p>
      <motion.h2 
        initial={{ scale: 0.5, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: index * 0.1 + 0.3, type: 'spring' }}
        className="text-4xl font-extrabold text-gray-800 dark:text-white mb-2 tracking-tight"
      >
        {value}
      </motion.h2>
      <motion.div 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={{ delay: index * 0.1 + 0.4 }}
        className={`text-sm font-bold ${isNegative ? 'text-red-500' : 'text-green-500'}`}
      >
          {change}
      </motion.div>
  </motion.div>
);

// --- Dashboard Component ---
const Dashboard: React.FC<{ 
  equipment: Equipment[], 
  alerts: Alert[], 
  onNavigate: (page: string) => void 
}> = ({ equipment, alerts, onNavigate }) => {
  // Состояния для интерактивности
  const [selectedDeviceType, setSelectedDeviceType] = useState<string>('all');
  const [selectedDevice, setSelectedDevice] = useState<Equipment | null>(null);
  const [timeRange, setTimeRange] = useState<string>('24h');
  const [showDeviceModal, setShowDeviceModal] = useState(false);
  
  const stats = useMemo(() => {
    return {
      total: equipment.length,
      uptime: '99.98%',
      openAlerts: alerts.filter(a => a.status === 'open').length,
      latency: Math.round(equipment.reduce((acc, curr) => acc + curr.metrics.latency, 0) / equipment.length) + 'ms',
      switches: equipment.filter(e => e.type === EquipmentType.SWITCH).length,
      routers: equipment.filter(e => e.type === EquipmentType.ROUTER).length,
      servers: equipment.filter(e => e.type === EquipmentType.SERVER).length,
      criticalAlerts: alerts.filter(a => a.severity === 'critical').length,
    };
  }, [equipment, alerts]);

  // Генерация данных трафика в зависимости от выбранного периода
  const trafficData = useMemo(() => {
    const now = new Date();
    let hours = 24;
    let interval = 1;
    
    switch(timeRange) {
      case '1h': hours = 1; interval = 5; break; // 12 точек по 5 минут
      case '6h': hours = 6; interval = 30; break; // 12 точек по 30 минут
      case '12h': hours = 12; interval = 60; break; // 12 точек по часу
      case '24h': hours = 24; interval = 60; break; // 24 точки по часу
      case '7d': hours = 168; interval = 360; break; // 28 точек по 6 часов
      case '30d': hours = 720; interval = 1440; break; // 30 точек по дню
    }
    
    const points = Math.min(hours * 60 / interval, 30);
    
    return Array.from({ length: points }, (_, i) => {
      const minutesAgo = (points - 1 - i) * interval;
      const date = new Date(now.getTime() - minutesAgo * 60000);
      
      let time = '';
      if (timeRange === '1h' || timeRange === '6h') {
        time = `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
      } else if (timeRange === '7d' || timeRange === '30d') {
        time = `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}`;
      } else {
        time = `${String(date.getHours()).padStart(2, '0')}:00`;
      }
      
      const hour = date.getHours();
      let baseTraffic = 0;
      if (hour >= 9 && hour <= 18) {
        baseTraffic = 60 + Math.random() * 30;
      } else if (hour >= 19 && hour <= 23) {
        baseTraffic = 40 + Math.random() * 20;
      } else {
        baseTraffic = 10 + Math.random() * 15;
      }
      
      return {
        time,
        incoming: Math.round(baseTraffic),
        outgoing: Math.round(baseTraffic * 0.7),
        total: Math.round(baseTraffic * 1.7)
      };
    });
  }, [timeRange]);

  // Фильтрация устройств по типу
  const filteredDevices = useMemo(() => {
    if (selectedDeviceType === 'all') return equipment;
    return equipment.filter(e => e.type === selectedDeviceType);
  }, [equipment, selectedDeviceType]);

  // Данные для графика загрузки устройств
  const resourceData = useMemo(() => {
    const devices = filteredDevices.slice(0, 10);
    return devices.length > 0 
      ? devices.map(device => ({
          id: device.id,
          name: device.name,
          type: device.type,
          cpu: device.metrics.cpu,
          memory: device.metrics.memory,
          cpuFill: device.metrics.cpu > 80 ? '#ef4444' : device.metrics.cpu > 60 ? '#f97316' : '#10b981',
          memoryFill: device.metrics.memory > 80 ? '#ef4444' : device.metrics.memory > 60 ? '#f97316' : '#3b82f6'
        }))
      : [
          { id: '1', name: 'Server-01', type: 'SERVER', cpu: 45, memory: 62, cpuFill: '#10b981', memoryFill: '#f97316' },
          { id: '2', name: 'Server-02', type: 'SERVER', cpu: 78, memory: 85, cpuFill: '#f97316', memoryFill: '#ef4444' },
        ];
  }, [filteredDevices]);

  // Обработчик клика по устройству на графике
  const handleDeviceClick = (data: any) => {
    if (data && data.activePayload && data.activePayload[0]) {
      const deviceName = data.activePayload[0].payload.name;
      const device = equipment.find(e => e.name === deviceName);
      if (device) {
        setSelectedDevice(device);
        setShowDeviceModal(true);
      }
    }
  };

  // Типы устройств для фильтра
  const deviceTypes = [
    { value: 'all', label: 'Все устройства' },
    { value: EquipmentType.SERVER, label: 'Серверы' },
    { value: EquipmentType.SWITCH, label: 'Коммутаторы' },
    { value: EquipmentType.ROUTER, label: 'Маршрутизаторы' },
    { value: EquipmentType.PRINTER, label: 'Принтеры' },
    { value: EquipmentType.COMPUTER, label: 'Компьютеры' },
  ];

  // Периоды времени для графика трафика
  const timeRanges = [
    { value: '1h', label: '1 час' },
    { value: '6h', label: '6 часов' },
    { value: '12h', label: '12 часов' },
    { value: '24h', label: '24 часа' },
    { value: '7d', label: '7 дней' },
    { value: '30d', label: '30 дней' },
  ];

  return (
    <motion.div 
      variants={pageVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      className="space-y-6"
    >
      {/* 1. Quick Navigation / Summary Cards (Top Row) */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
        <DashboardSummaryCard 
          icon={<Network className="w-6 h-6 text-red-500" />}
          iconBg="bg-red-50"
          label="Коммутаторы"
          subLabel={`${stats.switches} Онлайн`}
          percent="100%"
          onClick={() => onNavigate('switches')}
          index={0}
        />
        <DashboardSummaryCard 
          icon={<Router className="w-6 h-6 text-green-500" />}
          iconBg="bg-green-50"
          label="Маршрутизаторы"
          subLabel={`${stats.routers} Онлайн`}
          percent="98%"
          onClick={() => onNavigate('routers')}
          index={1}
        />
        <DashboardSummaryCard 
          icon={<Server className="w-6 h-6 text-yellow-500" />}
          iconBg="bg-yellow-50"
          label="Серверы"
          subLabel={`${stats.servers} Онлайн`}
          percent="92%"
          onClick={() => onNavigate('servers')}
          index={2}
        />
        <DashboardSummaryCard 
          icon={<AlertTriangle className="w-6 h-6 text-red-500" />}
          iconBg="bg-red-50"
          label="Ошибки"
          subLabel={`${stats.criticalAlerts} Критично`}
          percent="12"
          onClick={() => onNavigate('alerts')}
          index={3}
        />
         <DashboardSummaryCard 
          icon={<Settings className="w-6 h-6 text-gray-500" />}
          iconBg="bg-gray-100"
          label="Настройки"
          subLabel="Конфигурация"
          onClick={() => onNavigate('settings')}
          index={4}
        />
      </div>

      {/* 2. KPI Cards (Second Row) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <KpiCard label="Всего устройств" value={stats.total.toLocaleString()} change="+1.2%" index={0} />
        <KpiCard label="Аптайм Системы" value={stats.uptime} change="+0.01%" index={1} />
        <KpiCard label="Активные Ошибки" value={stats.openAlerts.toString()} change="-5.0%" isNegative index={2} />
        <KpiCard label="Задержка" value={stats.latency} change="+2.1%" index={3} />
      </div>

      {/* 3. Charts Area - Expandable */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Network Traffic - Expandable with Time Range Selector */}
        <motion.div 
          className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm"
          whileHover={{ scale: 1.005 }}
        >
          {/* Header with Time Range Selector */}
          <div className="flex flex-col mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-gray-800 dark:text-white font-bold text-lg">Сетевой Трафик</h3>
              <div className="flex items-center space-x-2">
                {timeRanges.map(range => (
                  <button
                    key={range.value}
                    onClick={() => setTimeRange(range.value)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                      timeRange === range.value
                        ? 'bg-[#DC2626] text-white shadow-md'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                    }`}
                  >
                    {range.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-extrabold text-gray-800 dark:text-white">
                  {trafficData[trafficData.length - 1]?.total || 0} Mbps
                </span>
                <span className="text-green-500 font-bold text-sm">↑ Текущий</span>
              </div>
              <div className="flex items-center space-x-3 text-xs">
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span className="text-gray-600 dark:text-gray-400">Входящий</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-gray-600 dark:text-gray-400">Исходящий</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Период: {timeRanges.find(r => r.value === timeRange)?.label} | Пик: {Math.max(...trafficData.map(d => d.total))} Mbps
            </p>
          </div>
          
          {/* Traffic Chart */}
          <div className="h-64 w-full">
             <ResponsiveContainer width="100%" height="100%">
               <AreaChart data={trafficData}>
                 <defs>
                   <linearGradient id="colorIncoming" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#f97316" stopOpacity={0.4}/>
                     <stop offset="95%" stopColor="#f97316" stopOpacity={0.05}/>
                   </linearGradient>
                   <linearGradient id="colorOutgoing" x1="0" y1="0" x2="0" y2="1">
                     <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                     <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05}/>
                   </linearGradient>
                 </defs>
                 <XAxis 
                   dataKey="time" 
                   tick={{fill: '#9CA3AF', fontSize: 10}} 
                   axisLine={{stroke: '#E5E7EB'}}
                   tickLine={false}
                   interval="preserveStartEnd"
                 />
                 <Tooltip 
                   cursor={{stroke: '#f97316', strokeWidth: 1, strokeDasharray: '5 5'}}
                   contentStyle={{
                     borderRadius: '12px', 
                     border: 'none', 
                     boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                     padding: '12px'
                   }}
                   labelStyle={{fontWeight: 'bold', marginBottom: '8px'}}
                   formatter={(value: any, name: string) => {
                     const labels: Record<string, string> = {
                       incoming: 'Входящий',
                       outgoing: 'Исходящий',
                       total: 'Всего'
                     };
                     return [`${value} Mbps`, labels[name] || name];
                   }}
                 />
                 <Area 
                   type="monotone" 
                   dataKey="incoming" 
                   stroke="#f97316" 
                   strokeWidth={2} 
                   fill="url(#colorIncoming)" 
                   name="incoming"
                 />
                 <Area 
                   type="monotone" 
                   dataKey="outgoing" 
                   stroke="#3b82f6" 
                   strokeWidth={2} 
                   fill="url(#colorOutgoing)" 
                   name="outgoing"
                 />
               </AreaChart>
             </ResponsiveContainer>
          </div>
          
          {/* Stats Footer */}
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 grid grid-cols-4 gap-4 text-center">
            <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl">
              <p className="text-xs text-gray-500 dark:text-gray-400">Текущий</p>
              <p className="text-lg font-bold text-gray-800 dark:text-white">
                {trafficData[trafficData.length - 1]?.total || 0} Mbps
              </p>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800/50 p-3 rounded-xl">
              <p className="text-xs text-gray-500 dark:text-gray-400">Средний</p>
              <p className="text-lg font-bold text-gray-800 dark:text-white">
                {Math.round(trafficData.reduce((sum, d) => sum + d.total, 0) / trafficData.length)} Mbps
              </p>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-xl">
              <p className="text-xs text-green-600">Минимум</p>
              <p className="text-lg font-bold text-green-600">
                {Math.min(...trafficData.map(d => d.total))} Mbps
              </p>
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-xl">
              <p className="text-xs text-red-600">Максимум</p>
              <p className="text-lg font-bold text-red-600">
                {Math.max(...trafficData.map(d => d.total))} Mbps
              </p>
            </div>
          </div>
        </motion.div>

        {/* Device Utilization - with Type Selector and Clickable Bars */}
        <motion.div 
          className="bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm"
          whileHover={{ scale: 1.005 }}
        >
          {/* Header with Device Type Selector */}
          <div className="flex flex-col mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-gray-800 dark:text-white font-bold text-lg">Загрузка Устройств</h3>
              <select
                value={selectedDeviceType}
                onChange={(e) => setSelectedDeviceType(e.target.value)}
                className="px-3 py-1.5 text-sm font-medium rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-none outline-none cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-700 transition-all"
              >
                {deviceTypes.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-baseline space-x-2">
                <span className="text-3xl font-extrabold text-gray-800 dark:text-white">
                  {resourceData.length > 0 
                    ? Math.round(resourceData.reduce((sum, s) => sum + s.cpu, 0) / resourceData.length)
                    : 0}%
                </span>
                <span className="text-gray-500 font-bold text-sm">Средняя CPU</span>
              </div>
              <div className="flex items-center space-x-3 text-xs">
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-gray-600 dark:text-gray-400">CPU</span>
                </div>
                <div className="flex items-center space-x-1">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-gray-600 dark:text-gray-400">RAM</span>
                </div>
              </div>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Показано {resourceData.length} из {filteredDevices.length} устройств | Клик для деталей
            </p>
          </div>
          
          {/* Device Chart - Clickable */}
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={resourceData} 
                margin={{ top: 20, right: 10, left: 10, bottom: 5 }}
                onClick={handleDeviceClick}
                style={{ cursor: 'pointer' }}
              >
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{fill: '#9CA3AF', fontSize: 10, fontWeight: 500}} 
                  angle={-45}
                  textAnchor="end"
                  height={60}
                />
                <Tooltip 
                  cursor={{fill: 'rgba(220, 38, 38, 0.1)'}} 
                  contentStyle={{
                    borderRadius: '12px', 
                    border: 'none', 
                    boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                    padding: '12px'
                  }}
                  formatter={(value: any, name: string) => {
                    const labels: Record<string, string> = {
                      cpu: 'CPU',
                      memory: 'Память'
                    };
                    return [`${value}%`, labels[name] || name];
                  }}
                />
                <Bar 
                  dataKey="cpu" 
                  radius={[8, 8, 0, 0]} 
                  barSize={30}
                  fill="#10b981"
                  name="cpu"
                >
                  {resourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.cpuFill} cursor="pointer" />
                  ))}
                </Bar>
                <Bar 
                  dataKey="memory" 
                  radius={[8, 8, 0, 0]} 
                  barSize={30}
                  fill="#3b82f6"
                  name="memory"
                >
                  {resourceData.map((entry, index) => (
                    <Cell key={`cell-mem-${index}`} fill={entry.memoryFill} cursor="pointer" />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          {/* Stats Footer */}
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 grid grid-cols-3 gap-4 text-center">
            <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded-xl cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/30 transition-all">
              <p className="text-xs text-green-600">Норма (&lt;60%)</p>
              <p className="text-xl font-bold text-green-600">
                {resourceData.filter(s => s.cpu < 60).length}
              </p>
            </div>
            <div className="bg-orange-50 dark:bg-orange-900/20 p-3 rounded-xl cursor-pointer hover:bg-orange-100 dark:hover:bg-orange-900/30 transition-all">
              <p className="text-xs text-orange-600">Высокая (60-80%)</p>
              <p className="text-xl font-bold text-orange-600">
                {resourceData.filter(s => s.cpu >= 60 && s.cpu < 80).length}
              </p>
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded-xl cursor-pointer hover:bg-red-100 dark:hover:bg-red-900/30 transition-all">
              <p className="text-xs text-red-600">Критично (&gt;80%)</p>
              <p className="text-xl font-bold text-red-600">
                {resourceData.filter(s => s.cpu >= 80).length}
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Device Details Modal */}
      <AnimatePresence>
        {showDeviceModal && selectedDevice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowDeviceModal(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#111827] rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-[#DC2626] to-[#B91C1C] p-6 text-white">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 bg-white/20 rounded-xl">
                      {selectedDevice.type === EquipmentType.SERVER && <Server className="w-8 h-8" />}
                      {selectedDevice.type === EquipmentType.SWITCH && <Network className="w-8 h-8" />}
                      {selectedDevice.type === EquipmentType.ROUTER && <Router className="w-8 h-8" />}
                      {selectedDevice.type === EquipmentType.PRINTER && <Printer className="w-8 h-8" />}
                      {selectedDevice.type === EquipmentType.COMPUTER && <Monitor className="w-8 h-8" />}
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold">{selectedDevice.name}</h2>
                      <p className="text-white/80">{selectedDevice.ip}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setShowDeviceModal(false)}
                    className="p-2 rounded-lg hover:bg-white/20 transition-colors"
                  >
                    <X className="w-6 h-6" />
                  </button>
                </div>
              </div>
              
              {/* Modal Content */}
              <div className="p-6 space-y-6">
                {/* Status Badge */}
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    selectedDevice.status === EquipmentStatus.OK 
                      ? 'bg-green-100 text-green-700' 
                      : selectedDevice.status === EquipmentStatus.WARNING
                      ? 'bg-yellow-100 text-yellow-700'
                      : 'bg-red-100 text-red-700'
                  }`}>
                    {selectedDevice.status === EquipmentStatus.OK ? '● Онлайн' : 
                     selectedDevice.status === EquipmentStatus.WARNING ? '● Предупреждение' : '● Оффлайн'}
                  </span>
                  <span className="text-gray-500 text-sm">Тип: {selectedDevice.type}</span>
                  <span className="text-gray-500 text-sm">Локация: {selectedDevice.location}</span>
                </div>
                
                {/* Metrics Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl text-center">
                    <p className="text-sm text-gray-500 mb-1">CPU</p>
                    <p className={`text-3xl font-bold ${
                      selectedDevice.metrics.cpu > 80 ? 'text-red-500' : 
                      selectedDevice.metrics.cpu > 60 ? 'text-orange-500' : 'text-green-500'
                    }`}>
                      {selectedDevice.metrics.cpu}%
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl text-center">
                    <p className="text-sm text-gray-500 mb-1">Память</p>
                    <p className={`text-3xl font-bold ${
                      selectedDevice.metrics.memory > 80 ? 'text-red-500' : 
                      selectedDevice.metrics.memory > 60 ? 'text-orange-500' : 'text-blue-500'
                    }`}>
                      {selectedDevice.metrics.memory}%
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl text-center">
                    <p className="text-sm text-gray-500 mb-1">Задержка</p>
                    <p className="text-3xl font-bold text-purple-500">
                      {selectedDevice.metrics.latency}ms
                    </p>
                  </div>
                  <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl text-center">
                    <p className="text-sm text-gray-500 mb-1">Аптайм</p>
                    <p className="text-3xl font-bold text-gray-700 dark:text-gray-300">
                      {selectedDevice.metrics.uptime}%
                    </p>
                  </div>
                </div>
                
                {/* Mini Chart - CPU/Memory History */}
                <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl">
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">История загрузки (24ч)</h4>
                  <div className="h-32">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={Array.from({ length: 24 }, (_, i) => ({
                        time: `${String(i).padStart(2, '0')}:00`,
                        cpu: Math.max(10, Math.min(95, selectedDevice.metrics.cpu + (Math.random() - 0.5) * 30)),
                        memory: Math.max(10, Math.min(95, selectedDevice.metrics.memory + (Math.random() - 0.5) * 20))
                      }))}>
                        <XAxis dataKey="time" tick={{fill: '#9CA3AF', fontSize: 10}} axisLine={false} tickLine={false} interval={5} />
                        <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }} />
                        <Line type="monotone" dataKey="cpu" stroke="#10b981" strokeWidth={2} dot={false} name="CPU" />
                        <Line type="monotone" dataKey="memory" stroke="#3b82f6" strokeWidth={2} dot={false} name="RAM" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                
                {/* Actions */}
                <div className="flex space-x-3">
                  <button 
                    onClick={() => { setShowDeviceModal(false); onNavigate('equipment'); }}
                    className="flex-1 py-3 bg-[#DC2626] hover:bg-[#B91C1C] text-white font-semibold rounded-xl transition-all"
                  >
                    Подробнее
                  </button>
                  <button 
                    onClick={() => setShowDeviceModal(false)}
                    className="flex-1 py-3 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl transition-all"
                  >
                    Закрыть
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// --- Page Header ---
const PageHeader: React.FC<{ title: string, subtitle?: string, action?: React.ReactNode }> = ({ title, subtitle, action }) => (
  <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
    <div>
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h2>
      {subtitle && <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">{subtitle}</p>}
    </div>
    {action}
  </div>
);

// --- Main App Component ---
export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState('dashboard');
  const [equipment, setEquipment] = useState<Equipment[]>(INITIAL_EQUIPMENT);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [alerts, setAlerts] = useState<Alert[]>(MOCK_ALERTS);
  const [tickets, setTickets] = useState<SupportTicket[]>(MOCK_TICKETS);
  
  // Default to Light Mode (false) as requested
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [isDbInitialized, setIsDbInitialized] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isAddEquipmentOpen, setIsAddEquipmentOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);

  // Функция для показа уведомлений
  const showNotification = (type: NotificationType, title: string, message: string) => {
    const id = `notif-${Date.now()}`;
    setNotifications(prev => [...prev, { id, type, title, message }]);
  };

  const closeNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Инициализация базы данных и Zabbix при загрузке
  useEffect(() => {
    const initApp = async () => {
      setIsLoading(true);
      try {
        const initialized = await dataService.init();
        setIsDbInitialized(initialized);
        
        if (initialized) {
          showNotification('success', 'Система готова', 'База данных и Zabbix API инициализированы');
        }
        
        // Загружаем данные из хранилища (если есть)
        try {
          setIsSyncing(true);
          
          // Сначала синхронизируем с Zabbix (импортируем существующие хосты)
          console.log('🔄 Синхронизация с Zabbix...');
          await dataService.syncWithZabbix();
          console.log('✅ Синхронизация завершена');
          
          const dbEquipment = dataService.getAllEquipment();
          const dbUsers = dataService.getAllUsers();
          const dbAlerts = dataService.getAllAlerts();
          const dbTickets = dataService.getAllTickets();
          
          // Загружаем данные из БД (без моковых данных)
          console.log(`📊 Загружено устройств: ${dbEquipment.length}`);
          console.log(`👥 Загружено пользователей: ${dbUsers.length}`);
          console.log(`⚠️ Загружено алертов: ${dbAlerts.length}`);
          console.log(`🎫 Загружено тикетов: ${dbTickets.length}`);
          
          setEquipment(dbEquipment);
          setUsers(dbUsers);
          setAlerts(dbAlerts);
          setTickets(dbTickets);
          
          // Если нет пользователей, создаем только админа
          if (dbUsers.length === 0) {
            const adminUser = {
              id: 'admin-1',
              username: 'admin',
              email: 'admin@netvision.com',
              password: 'admin',
              role: 'admin' as const,
              status: 'active' as const,
              lastActive: 'Только что'
            };
            dataService.createUser(adminUser, 'system');
            setUsers([adminUser]);
            console.log('✅ Создан администратор по умолчанию (admin/admin)');
          }
          
          setIsSyncing(false);
        } catch (e) {
          console.error('Ошибка загрузки данных:', e);
          setIsSyncing(false);
          // Пустые массивы при ошибке
          setEquipment([]);
          setUsers([]);
          setAlerts([]);
          setTickets([]);
        }
      } catch (error) {
        console.error('❌ Ошибка инициализации:', error);
        showNotification('error', 'Ошибка', 'Не удалось инициализировать систему');
      } finally {
        setIsLoading(false);
      }
    };
    
    initApp();
    
    return () => {
      dataService.stopZabbixSync();
    };
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  // Периодическое обновление данных из хранилища (после синхронизации с Zabbix)
  useEffect(() => {
    if (!user || !isDbInitialized) return;
    
    const interval = setInterval(() => {
      // Обновляем оборудование из хранилища (уже синхронизировано с Zabbix)
      const updatedEquipment = dataService.getAllEquipment();
      if (updatedEquipment.length > 0) {
        setEquipment(updatedEquipment);
      }
      
      // Обновляем алерты
      const updatedAlerts = dataService.getAllAlerts();
      if (updatedAlerts.length > 0) {
        setAlerts(updatedAlerts);
      }
    }, 5000); // Каждые 5 секунд
    
    return () => clearInterval(interval);
  }, [user, isDbInitialized]);

  // Handlers
  const handleLogin = (loggedInUser: User) => {
      setUser(loggedInUser);
      showNotification('success', 'Добро пожаловать!', `Вы вошли как ${loggedInUser.username}`);
  };
  
  const handleLogout = () => {
      setUser(null);
      setSelectedEquipment(null);
      setActivePage('dashboard');
  };

  const handleCreateUser = (newUser: Omit<User, 'id'> & { password: string }) => {
      const u: User = {
          id: Date.now().toString(),
          username: newUser.username,
          email: newUser.email,
          role: newUser.role,
          status: newUser.status,
          lastActive: 'Только что'
      };
      
      // Сохраняем в БД
      if (isDbInitialized && user) {
        const success = dataService.createUser({ ...u, password: newUser.password }, user.username);
        if (success) {
          showNotification('success', 'Пользователь создан', `${u.username} успешно добавлен в систему`);
        } else {
          showNotification('error', 'Ошибка', 'Не удалось создать пользователя');
          return;
        }
      }
      
      setUsers([...users, u]);
  };

  const handleUpdateUser = (id: string, updates: Partial<User>) => {
    if (isDbInitialized && user) {
      const existingUser = users.find(u => u.id === id);
      if (!existingUser) return;
      
      const updatedUser = { ...existingUser, ...updates };
      const success = dataService.updateUser(updatedUser, user.username);
      if (success) {
        showNotification('success', 'Пользователь обновлен', 'Изменения сохранены');
      } else {
        showNotification('error', 'Ошибка', 'Не удалось обновить пользователя');
        return;
      }
    }
    
    setUsers(users.map(u => u.id === id ? { ...u, ...updates } : u));
  };

  const handleDeleteUser = (id: string) => {
    if (isDbInitialized && user) {
      const success = dataService.deleteUser(id, user.username);
      if (success) {
        showNotification('success', 'Пользователь удален', 'Пользователь удален из системы');
      } else {
        showNotification('error', 'Ошибка', 'Не удалось удалить пользователя');
        return;
      }
    }
    
    setUsers(users.filter(u => u.id !== id));
  };

  const handleMarkAlertAsRead = (id: string) => {
    if (isDbInitialized && user) {
      dataService.updateAlertStatus(id, 'acknowledged', user.username);
    }
    setAlerts(alerts.map(a => a.id === id ? { ...a, status: 'acknowledged' as any } : a));
    showNotification('info', 'Уведомление прочитано', 'Статус обновлен');
  };

  const handleClearAllAlerts = () => {
    if (isDbInitialized && user) {
      alerts.forEach(a => {
        if (a.status === 'open') {
          dataService.updateAlertStatus(a.id, 'resolved', user.username);
        }
      });
    }
    setAlerts(alerts.map(a => ({ ...a, status: 'resolved' as any })));
    showNotification('success', 'Все уведомления очищены', 'Все алерты отмечены как решенные');
  };

  const handleAddEquipment = async (newEquipment: Equipment) => {
    if (user) {
      try {
        // Показываем индикатор загрузки
        showNotification('info', 'Добавление устройства', 'Создание в Zabbix...');
        
        // Импортируем devicesService
        const { devicesService } = await import('./services/devicesService');
        
        // Определяем тип устройства для API
        const typeMap: Record<string, string> = {
          [EquipmentType.SWITCH]: 'switch',
          [EquipmentType.ROUTER]: 'router',
          [EquipmentType.SERVER]: 'server',
          [EquipmentType.PRINTER]: 'printer',
          [EquipmentType.COMPUTER]: 'computer'
        };
        
        // Создаем устройство через API (добавляется в Zabbix и MySQL)
        const createdDevice = await devicesService.createDevice({
          name: newEquipment.name,
          ip_address: newEquipment.ip_address,
          device_type: typeMap[newEquipment.type] || 'unknown',
          location: newEquipment.location,
          inventory_number: newEquipment.inventory_number,
          serial_number: newEquipment.details?.serial,
          manufacturer: newEquipment.details?.model?.split(' ')[0],
          model: newEquipment.details?.model,
          responsible_person: newEquipment.owner,
          tags: (newEquipment as any).tags || []
        });
        
        console.log('✅ Устройство создано:', createdDevice);
        
        // Синхронизируем список устройств
        await devicesService.syncDevices();
        
        // Обновляем локальный список
        if (isDbInitialized) {
          await dataService.syncWithZabbix();
          const updatedEquipment = dataService.getAllEquipment();
          setEquipment(updatedEquipment);
        }
        
        showNotification('success', 'Устройство добавлено', `${newEquipment.name} успешно добавлено в систему и Zabbix`);
      } catch (error) {
        console.error('Ошибка добавления устройства:', error);
        showNotification('error', 'Ошибка', error instanceof Error ? error.message : 'Не удалось добавить устройство');
      }
    }
  };

  const getPageContent = () => {
    if (selectedEquipment) return (
        <EquipmentDetails 
          equipment={selectedEquipment} 
          onClose={() => setSelectedEquipment(null)}
          ports={getMockPorts(selectedEquipment.id)}
          logs={getMockDeviceLogs(selectedEquipment.id)}
          recommendations={getRecommendations(selectedEquipment)}
          isAdmin={user?.role === 'admin'}
        />
    );

    const commonListProps = { onEdit: setSelectedEquipment };

    switch (activePage) {
      case 'dashboard': return <Dashboard equipment={equipment} alerts={alerts} onNavigate={setActivePage} />;
      case 'topology': return (
          <div>
            <PageHeader title="Топология" subtitle="Карта сети" />
            <NetworkTopology nodes={TOPOLOGY_NODES} links={TOPOLOGY_LINKS} onNodeClick={(id) => { const e = equipment.find(x => x.id === id); if(e) setSelectedEquipment(e); }} />
          </div>
      );
      case 'switches': return (
        <div>
          <PageHeader 
            title="Коммутаторы" 
            action={(user?.role === 'admin' || user?.role === 'operator') && (
              <motion.button 
                onClick={() => setIsAddEquipmentOpen(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-2 rounded-xl font-medium shadow-lg shadow-orange-500/30"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить устройство</span>
              </motion.button>
            )}
          /> 
          <EquipmentTable items={equipment.filter(e => e.type === EquipmentType.SWITCH)} {...commonListProps} />
        </div>
      );
      case 'routers': return (
        <div>
          <PageHeader 
            title="Маршрутизаторы"
            action={(user?.role === 'admin' || user?.role === 'operator') && (
              <motion.button 
                onClick={() => setIsAddEquipmentOpen(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-2 rounded-xl font-medium shadow-lg shadow-orange-500/30"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить устройство</span>
              </motion.button>
            )}
          /> 
          <EquipmentTable items={equipment.filter(e => e.type === EquipmentType.ROUTER)} {...commonListProps} />
        </div>
      );
      case 'servers': return (
        <div>
          <PageHeader 
            title="Серверы"
            action={(user?.role === 'admin' || user?.role === 'operator') && (
              <motion.button 
                onClick={() => setIsAddEquipmentOpen(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-2 rounded-xl font-medium shadow-lg shadow-orange-500/30"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить устройство</span>
              </motion.button>
            )}
          /> 
          <EquipmentTable items={equipment.filter(e => e.type === EquipmentType.SERVER)} {...commonListProps} />
        </div>
      );
      case 'printers': return (
        <div>
          <PageHeader 
            title="Принтеры"
            action={(user?.role === 'admin' || user?.role === 'operator') && (
              <motion.button 
                onClick={() => setIsAddEquipmentOpen(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-2 rounded-xl font-medium shadow-lg shadow-orange-500/30"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить устройство</span>
              </motion.button>
            )}
          /> 
          <EquipmentTable items={equipment.filter(e => e.type === EquipmentType.PRINTER)} {...commonListProps} />
        </div>
      );
      case 'computers': return (
        <div>
          <PageHeader 
            title="Рабочие Станции"
            action={(user?.role === 'admin' || user?.role === 'operator') && (
              <motion.button 
                onClick={() => setIsAddEquipmentOpen(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-2 rounded-xl font-medium shadow-lg shadow-orange-500/30"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить устройство</span>
              </motion.button>
            )}
          /> 
          <EquipmentTable items={equipment.filter(e => e.type === EquipmentType.COMPUTER)} {...commonListProps} />
        </div>
      );
      case 'devices': return (
        <div>
          <PageHeader 
            title="Все Устройства"
            action={(user?.role === 'admin' || user?.role === 'operator') && (
              <motion.button 
                onClick={() => setIsAddEquipmentOpen(true)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-4 py-2 rounded-xl font-medium shadow-lg shadow-orange-500/30"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить устройство</span>
              </motion.button>
            )}
          /> 
          <EquipmentTable items={equipment} {...commonListProps} />
        </div>
      );
      case 'alerts': return (
          <div>
            <PageHeader title="Системные Ошибки" subtitle="Журнал событий" />
            <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
               <table className="w-full text-left text-sm">
                <thead className="bg-gray-50 dark:bg-[#1F2937] text-xs uppercase text-gray-500 font-bold">
                  <tr>
                    <th className="px-6 py-4">Важность</th>
                    <th className="px-6 py-4">Устройство</th>
                    <th className="px-6 py-4">Ошибка</th>
                    <th className="px-6 py-4">Статус</th>
                    <th className="px-6 py-4">Время</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {alerts.map(alert => (
                    <tr key={alert.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                       <td className="px-6 py-4"><span className={`inline-block w-2.5 h-2.5 rounded-full ${alert.severity === 'critical' ? 'bg-red-500' : 'bg-yellow-500'}`}></span></td>
                       <td className="px-6 py-4 font-bold">{alert.device}</td>
                       <td className="px-6 py-4 text-gray-600">{alert.message}</td>
                       <td className="px-6 py-4"><span className="px-2 py-1 bg-gray-100 rounded text-xs font-bold">{alert.status}</span></td>
                       <td className="px-6 py-4 text-gray-400">{alert.timestamp}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
      );
      case 'support': return (
          <SupportCenter 
             user={user!} 
             tickets={tickets} 
             equipment={equipment} 
             onUpdateStatus={(id, s) => setTickets(tickets.map(t => t.id === id ? {...t, status: s} : t))}
             onCreateTicket={(t) => setTickets([...tickets, { ...t, id: Date.now().toString(), status: 'new', userId: user!.id, username: user!.username, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }])}
          />
      );
      case 'users': return (
          <UserManagement 
            users={users}
            currentUser={user!}
            onCreateUser={handleCreateUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
          />
      );
      case 'export': return (
          <ExportData 
            equipment={equipment}
            users={users}
            alerts={alerts}
            tickets={tickets}
          />
      );
      case 'settings': return <div><PageHeader title="Настройки" /> <NotificationSettings /></div>;
      default: return <div>Not Found</div>;
    }
  };

  // Показываем экран загрузки при инициализации
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className="w-16 h-16 border-4 border-orange-500 border-t-transparent rounded-full mx-auto mb-4"
          />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Загрузка NetVision Pro</h2>
          <p className="text-gray-500 text-sm">
            {isSyncing ? 'Синхронизация с Zabbix...' : 'Инициализация системы...'}
          </p>
        </div>
      </div>
    );
  }

  if (!user) return (
    <>
      <LoginScreen onLogin={handleLogin} />
      <NotificationContainer notifications={notifications} onClose={closeNotification} />
    </>
  );
  
  return (
    <>
      <NotificationContainer notifications={notifications} onClose={closeNotification} />
      <Layout 
      user={user} 
      onLogout={handleLogout} 
      activePage={selectedEquipment ? '' : activePage} 
      onNavigate={(p) => {setSelectedEquipment(null); setActivePage(p)}} 
      isDarkMode={isDarkMode} 
      toggleTheme={toggleTheme}
      newTicketCount={tickets.filter(t => t.status === 'new').length}
      alerts={alerts}
      onMarkAlertAsRead={handleMarkAlertAsRead}
      onClearAllAlerts={handleClearAllAlerts}
    >
      {getPageContent()}
    </Layout>
    <AddEquipmentModal 
      isOpen={isAddEquipmentOpen} 
      onClose={() => setIsAddEquipmentOpen(false)} 
      onAdd={handleAddEquipment} 
    />
    <AIAssistant 
      equipment={equipment}
      alerts={alerts}
      userName={user?.username}
    />
    </>
  );
}
