
import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Server, Router, Network, Settings, LogOut, 
  Bell, Printer, Monitor, AlertTriangle, Users, Search, Moon, Sun, Menu, MessageSquare,
  ChevronDown, ChevronRight, HardDrive, Download
} from 'lucide-react';
import { User, Alert } from '../types';
import NotificationPanel from './NotificationPanel';

interface LayoutProps {
  children: React.ReactNode;
  user: User | null;
  onLogout: () => void;
  activePage: string;
  onNavigate: (page: string) => void;
  isDarkMode: boolean;
  toggleTheme: () => void;
  newTicketCount?: number;
  alerts?: Alert[];
  onMarkAlertAsRead?: (id: string) => void;
  onClearAllAlerts?: () => void;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  user, 
  onLogout, 
  activePage, 
  onNavigate, 
  isDarkMode, 
  toggleTheme, 
  newTicketCount = 0,
  alerts = [],
  onMarkAlertAsRead = () => {},
  onClearAllAlerts = () => {}
}) => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // State for collapsible menus
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['devices-group']);

  useEffect(() => {
    // Auto-expand group if active page is inside it
    const devicePages = ['switches', 'routers', 'servers', 'printers', 'computers', 'devices'];
    if (devicePages.includes(activePage)) {
        if (!expandedMenus.includes('devices-group')) {
            setExpandedMenus(prev => [...prev, 'devices-group']);
        }
    }
  }, [activePage]);

  if (!user) {
    return <>{children}</>;
  }

  const toggleMenu = (id: string) => {
      setExpandedMenus(prev => 
        prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
      );
  };

  const navItems = [
    { id: 'dashboard', label: 'Дашборд', icon: LayoutDashboard },
    {
        id: 'devices-group',
        label: 'Устройства',
        icon: HardDrive,
        children: [
            { id: 'switches', label: 'Коммутаторы', icon: Network },
            { id: 'routers', label: 'Маршрутизаторы', icon: Router },
            { id: 'servers', label: 'Серверы', icon: Server },
            { id: 'printers', label: 'Принтеры', icon: Printer },
            { id: 'computers', label: 'Рабочие Станции', icon: Monitor },
            { id: 'devices', label: 'Все Устройства', icon: Settings },
        ]
    },
    { id: 'alerts', label: 'Ошибки', icon: AlertTriangle },
    { id: 'support', label: 'Поддержка', icon: MessageSquare, badge: newTicketCount > 0 && user.role === 'admin' ? newTicketCount : undefined },
    { id: 'users', label: 'Пользователи', icon: Users, adminOnly: true },
    { id: 'export', label: 'Экспорт данных', icon: Download, adminOnly: true },
    { id: 'settings', label: 'Настройки', icon: Settings },
  ];

  const handleSearch = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      console.log('Поиск:', searchQuery);
    }
  };

  return (
    <div className={`flex h-screen overflow-hidden font-sans transition-colors duration-300 ${isDarkMode ? 'bg-[#0f1219] text-white' : 'bg-gray-100 text-slate-800'}`}>
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 transform ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform duration-300 ease-in-out ${isDarkMode ? 'bg-[#111827] border-gray-800' : 'bg-white border-gray-100'} border-r flex flex-col shadow-sm`}>
        <div className="h-20 flex items-center px-4">
          {/* РЖД-Медицина Logo */}
          <div className="flex items-center">
            <img src="/logo.jpg" alt="РЖД-Медицина" className="h-14 w-auto object-contain" />
          </div>
        </div>

        <nav className="flex-1 py-4 px-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            if (item.adminOnly && user.role !== 'admin') return null;

            // Render Group with Children
            if (item.children) {
                const isExpanded = expandedMenus.includes(item.id);
                const isActiveGroup = item.children.some(child => child.id === activePage);
                
                return (
                    <div key={item.id} className="space-y-1 mb-2">
                        <button
                            onClick={() => toggleMenu(item.id)}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 group ${
                                isActiveGroup && !isExpanded
                                ? (isDarkMode ? 'text-white bg-gray-800' : 'text-[#E53935] bg-red-50')
                                : (isDarkMode ? 'text-gray-400 hover:text-gray-100 hover:bg-gray-800' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50')
                            }`}
                        >
                            <div className="flex items-center">
                                <item.icon className={`w-5 h-5 mr-3 ${isActiveGroup ? (isDarkMode ? 'text-white' : 'text-[#E53935]') : 'opacity-70 group-hover:opacity-100'}`} />
                                <span className="font-semibold text-sm">{item.label}</span>
                            </div>
                            {isExpanded ? <ChevronDown className="w-4 h-4 opacity-50" /> : <ChevronRight className="w-4 h-4 opacity-50" />}
                        </button>

                        {/* Submenu */}
                        {isExpanded && (
                            <div className="ml-4 pl-4 border-l border-gray-100 dark:border-gray-800 space-y-1 mt-1">
                                {item.children.map(child => {
                                    const isChildActive = activePage === child.id;
                                    return (
                                        <button
                                            key={child.id}
                                            onClick={() => {
                                                onNavigate(child.id);
                                                setMobileMenuOpen(false);
                                            }}
                                            className={`w-full flex items-center px-4 py-2.5 rounded-xl transition-all duration-200 text-sm font-medium ${
                                                isChildActive
                                                  ? (isDarkMode ? 'text-white bg-[#E53935]/20' : 'text-[#E53935] bg-red-50')
                                                  : (isDarkMode ? 'text-gray-400 hover:text-white' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50')
                                            }`}
                                        >
                                            <div className={`w-1.5 h-1.5 rounded-full mr-3 ${isChildActive ? 'bg-[#E53935]' : 'bg-transparent'}`}></div>
                                            <span>{child.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                );
            }

            // Render Single Item
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center px-4 py-3 rounded-xl transition-all duration-200 group relative mb-1 ${
                  isActive
                    ? (isDarkMode ? 'bg-[#E53935]/10 text-[#E53935]' : 'bg-red-50 text-[#E53935] shadow-sm')
                    : isDarkMode 
                      ? 'text-gray-400 hover:text-gray-100 hover:bg-gray-800' 
                      : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
                }`}
              >
                {isActive && !isDarkMode && <div className="absolute left-0 top-1/2 transform -translate-y-1/2 w-1 h-8 bg-[#E53935] rounded-r-full"></div>}
                
                <item.icon className={`w-5 h-5 mr-3 ${isActive ? (isDarkMode ? 'text-[#E53935]' : 'text-[#E53935]') : 'opacity-70 group-hover:opacity-100'}`} />
                <span className="font-semibold text-sm">{item.label}</span>
                {item.badge && (
                    <span className="absolute right-3 top-3.5 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full shadow-lg shadow-red-500/50">
                        {item.badge}
                    </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-6 border-t border-inherit mt-auto">
            {/* User Mini Profile */}
            <div className="flex items-center mb-4 cursor-pointer hover:opacity-80 transition-opacity">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold mr-3 border-2 border-white shadow-sm ${isDarkMode ? 'bg-gray-700 text-gray-300 border-gray-600' : 'bg-red-100 text-[#E53935]'}`}>
                    {user.username.charAt(0).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                    <p className={`text-sm font-bold truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{user.username}</p>
                    <p className={`text-xs truncate capitalize ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`}>{user.role === 'admin' ? 'Администратор' : 'Пользователь'}</p>
                </div>
            </div>
            {/* Telegram Support Button */}
            <a
                href="https://t.me/rzhd_support_bot"
                target="_blank"
                rel="noopener noreferrer"
                className={`w-full flex items-center justify-center px-3 py-2.5 mb-2 rounded-lg transition-all text-sm font-medium bg-gradient-to-r from-[#0088cc] to-[#0077b5] text-white hover:shadow-lg hover:shadow-blue-500/30 hover:scale-[1.02]`}
            >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
                </svg>
                <span>Техподдержка</span>
            </a>
            <button
                onClick={onLogout}
                className={`w-full flex items-center justify-center px-3 py-2 rounded-lg transition-colors text-sm font-medium ${isDarkMode ? 'text-gray-400 hover:text-red-400 hover:bg-gray-800' : 'text-gray-500 hover:text-red-600 hover:bg-red-50'}`}
            >
                <LogOut className="w-4 h-4 mr-2" />
                <span>Выйти из системы</span>
            </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        {/* Top Header */}
        <header className={`h-20 flex items-center justify-between px-8 z-10 ${isDarkMode ? 'bg-[#111827] border-b border-gray-800' : 'bg-[#f8f9fc]'}`}>
          <div className="flex items-center flex-1">
            <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden mr-4 p-2 text-gray-500">
              <Menu className="w-6 h-6" />
            </button>
            
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white mr-8 hidden md:block">
                {activePage === 'dashboard' ? 'Дашборд' : 
                 activePage === 'switches' ? 'Коммутаторы' :
                 activePage === 'routers' ? 'Маршрутизаторы' :
                 activePage === 'alerts' ? 'Системные Ошибки' :
                 activePage === 'users' ? 'Пользователи' :
                 activePage === 'export' ? 'Экспорт данных' :
                 activePage === 'settings' ? 'Настройки' :
                 activePage === 'support' ? 'Поддержка' :
                 'Панель управления'}
            </h1>

            {/* Search Bar - SaaS Style */}
            <div className="relative w-full max-w-sm hidden md:block">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-4 w-4 text-gray-400" />
              </span>
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearch}
                placeholder="Поиск..." 
                className={`block w-full pl-10 pr-3 py-2.5 rounded-xl leading-5 text-sm transition-shadow focus:outline-none focus:ring-2 focus:ring-[#E53935]/50 ${
                  isDarkMode 
                    ? 'bg-[#1F2937] border-none text-gray-200 placeholder-gray-500' 
                    : 'bg-white border-none text-gray-900 placeholder-gray-400 shadow-sm'
                }`}
              />
            </div>
          </div>
          
          <div className="flex items-center space-x-3 ml-4">
             {/* Theme Toggle */}
             <button 
                onClick={toggleTheme}
                title={isDarkMode ? "Светлая тема" : "Темная тема"}
                className={`p-2.5 rounded-full transition-all shadow-sm ${isDarkMode ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' : 'bg-white text-gray-500 hover:text-[#E53935]'}`}
             >
                {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
             </button>

             {/* Notifications */}
             <div className="relative">
                <button 
                  onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                  title="Уведомления"
                  className={`p-2.5 rounded-full transition-all shadow-sm relative ${isDarkMode ? 'bg-gray-800 text-gray-400 hover:text-white' : 'bg-white text-gray-500 hover:text-[#E53935]'}`}
                >
                  <Bell className="w-5 h-5" />
                  {alerts.filter(a => a.status === 'open').length > 0 && (
                       <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 rounded-full border-2 border-white dark:border-gray-900 animate-pulse"></span>
                  )}
                </button>
             </div>
            
             {/* Profile */}
             <div className="pl-2">
              <button 
                onClick={() => setIsProfileOpen(!isProfileOpen)}
                className="flex items-center space-x-3 focus:outline-none"
              >
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center overflow-hidden border-2 border-white shadow-sm">
                   <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${user.username}`} alt="avatar" className="w-full h-full" />
                </div>
              </button>
            </div>
          </div>
        </header>

        {/* Notification Panel */}
        <NotificationPanel
          isOpen={isNotificationsOpen}
          onClose={() => setIsNotificationsOpen(false)}
          alerts={alerts}
          onMarkAsRead={onMarkAlertAsRead}
          onClearAll={onClearAllAlerts}
        />

        {/* Scrollable Content Area */}
        <main className={`flex-1 overflow-y-auto p-6 md:px-8 md:py-8 ${isDarkMode ? 'bg-[#0f1219]' : 'bg-[#f8f9fc]'}`}>
          <div className="max-w-[1600px] mx-auto h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
