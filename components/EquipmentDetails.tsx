
import React, { useState } from 'react';
import { Equipment, Port, DeviceLog, Recommendation, EquipmentType } from '../types';
import { X, Server, Network, Router as RouterIcon, Printer, Monitor, FileText, User, Activity, Shield, Cpu, Thermometer, Clock, AlertTriangle, Power, RefreshCw, Command, Settings, MessageSquare } from 'lucide-react';
import PortList from './PortList';
import DeviceLogs from './DeviceLogs';

interface EquipmentDetailsProps {
  equipment: Equipment;
  onClose: () => void;
  ports: Port[];
  logs: DeviceLog[];
  recommendations: Recommendation[];
  onReportProblem?: (device: Equipment) => void;
  isAdmin: boolean;
}

const EquipmentDetails: React.FC<EquipmentDetailsProps> = ({ equipment, onClose, ports, logs, recommendations, onReportProblem, isAdmin }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'ports' | 'logs' | 'management' | 'inventory'>('overview');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const getIcon = () => {
      switch(equipment.type) {
          case EquipmentType.SWITCH: return <Network className="w-8 h-8 text-blue-500" />;
          case EquipmentType.ROUTER: return <RouterIcon className="w-8 h-8 text-orange-500" />;
          case EquipmentType.SERVER: return <Server className="w-8 h-8 text-indigo-500" />;
          case EquipmentType.PRINTER: return <Printer className="w-8 h-8 text-purple-500" />;
          case EquipmentType.COMPUTER: return <Monitor className="w-8 h-8 text-teal-500" />;
          default: return <Settings className="w-8 h-8 text-gray-500" />;
      }
  };

  const handleDeviceAction = (action: string) => {
    if(confirm(`Вы уверены, что хотите выполнить действие: ${action}?`)) {
        setActionLoading(action);
        setTimeout(() => {
            setActionLoading(null);
            alert(`Команда "${action}" успешно отправлена на ${equipment.name}.`);
        }, 2000);
    }
  };

  const hasPorts = [EquipmentType.SWITCH, EquipmentType.ROUTER, EquipmentType.SERVER].includes(equipment.type);

  // Mapping status to Russian
  const statusMap: Record<string, string> = {
    'ok': 'Норма',
    'warning': 'Внимание',
    'critical': 'Критично',
    'maintenance': 'Обслуживание',
    'offline': 'Офлайн'
  };

  // Mapping tabs to Russian
  const tabMap: Record<string, string> = {
    'overview': 'Обзор',
    'ports': 'Порты',
    'logs': 'Логи',
    'management': 'Управление',
    'inventory': 'Инвентарь'
  };

  // Filter tabs for non-admins
  const visibleTabs = ['overview', hasPorts ? 'ports' : null, 'logs', isAdmin ? 'management' : null, 'inventory'].filter(Boolean);

  return (
    <div className="bg-white dark:bg-[#111827] rounded-xl shadow-2xl border border-gray-200 dark:border-gray-800 flex flex-col h-full overflow-hidden transition-colors duration-300">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#1F2937] flex items-center justify-between transition-colors">
         <div className="flex items-center space-x-4">
            <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
               {getIcon()}
            </div>
            <div>
               <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center space-x-2">
                   <span>{equipment.name}</span>
                   <span className={`px-2 py-0.5 rounded text-xs uppercase border font-medium ${
                       equipment.status === 'ok' ? 'bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800' :
                       equipment.status === 'warning' ? 'bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800' :
                       equipment.status === 'offline' ? 'bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:border-gray-600' :
                       'bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800'
                   }`}>{statusMap[equipment.status] || equipment.status}</span>
               </h2>
               <div className="text-sm text-gray-500 dark:text-gray-400 font-mono mt-1 flex space-x-4">
                   <span>IP: {equipment.ip_address}</span>
                   <span className="text-gray-300 dark:text-gray-600">|</span>
                   <span>INV: {equipment.inventory_number}</span>
                   <span className="text-gray-300 dark:text-gray-600">|</span>
                   <span>{equipment.location}</span>
               </div>
            </div>
         </div>
         <div className="flex items-center space-x-2">
             {!isAdmin && onReportProblem && (
                 <button 
                    onClick={() => onReportProblem(equipment)}
                    className="flex items-center space-x-2 px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm transition-colors"
                 >
                     <MessageSquare className="w-4 h-4" />
                     <span>Сообщить о проблеме</span>
                 </button>
             )}
             <button onClick={onClose} className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors p-2 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg">
                 <X className="w-6 h-6" />
             </button>
         </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#1F2937] px-6 transition-colors overflow-x-auto">
         {visibleTabs.map(tab => (
             <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors capitalize whitespace-nowrap ${
                    activeTab === tab 
                    ? 'border-blue-500 text-blue-600 dark:text-white' 
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-700'
                }`}
             >
                 {tabMap[tab as string]}
             </button>
         ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 bg-gray-100 dark:bg-[#0B1120] transition-colors">
          {activeTab === 'overview' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Left Column: Metrics */}
                  <div className="lg:col-span-2 space-y-6">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="bg-white dark:bg-[#1F2937] p-4 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm">
                              <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 mb-2">
                                  <Cpu className="w-4 h-4" />
                                  <span className="text-xs uppercase">CPU</span>
                              </div>
                              <div className="text-2xl font-bold text-gray-900 dark:text-white">{equipment.metrics.cpu}%</div>
                              <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mt-2">
                                  <div className={`h-1.5 rounded-full ${equipment.metrics.cpu > 80 ? 'bg-red-500' : 'bg-blue-500'}`} style={{width: `${equipment.metrics.cpu}%`}}></div>
                              </div>
                          </div>
                          <div className="bg-white dark:bg-[#1F2937] p-4 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm">
                              <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 mb-2">
                                  <Activity className="w-4 h-4" />
                                  <span className="text-xs uppercase">Память</span>
                              </div>
                              <div className="text-2xl font-bold text-gray-900 dark:text-white">{equipment.metrics.memory}%</div>
                              <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full mt-2">
                                  <div className="h-1.5 rounded-full bg-purple-500" style={{width: `${equipment.metrics.memory}%`}}></div>
                              </div>
                          </div>
                          <div className="bg-white dark:bg-[#1F2937] p-4 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm">
                              <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 mb-2">
                                  <Thermometer className="w-4 h-4" />
                                  <span className="text-xs uppercase">Темп.</span>
                              </div>
                              <div className="text-2xl font-bold text-gray-900 dark:text-white">{equipment.metrics.temperature}°C</div>
                          </div>
                          <div className="bg-white dark:bg-[#1F2937] p-4 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm">
                              <div className="flex items-center space-x-2 text-gray-500 dark:text-gray-400 mb-2">
                                  <Clock className="w-4 h-4" />
                                  <span className="text-xs uppercase">Аптайм</span>
                              </div>
                              <div className="text-lg font-bold text-gray-900 dark:text-white">{Math.floor(equipment.metrics.uptime / 3600)} ч</div>
                          </div>
                      </div>

                      {/* Special Modules */}
                      {equipment.type === EquipmentType.PRINTER && (
                          <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-gray-200 dark:border-gray-800 p-5 shadow-sm">
                              <h3 className="text-gray-900 dark:text-white font-medium mb-4">Уровень тонера</h3>
                              <div className="grid grid-cols-4 gap-4">
                                  {[
                                      { l: 'Black', v: equipment.metrics.toner_black, c: 'bg-black' },
                                      { l: 'Cyan', v: equipment.metrics.toner_cyan, c: 'bg-cyan-500' },
                                      { l: 'Magenta', v: equipment.metrics.toner_magenta, c: 'bg-pink-500' },
                                      { l: 'Yellow', v: equipment.metrics.toner_yellow, c: 'bg-yellow-400' },
                                  ].map((t) => (
                                      <div key={t.l} className="text-center">
                                          <div className="h-24 w-8 mx-auto bg-gray-200 dark:bg-gray-700 rounded-full relative overflow-hidden border border-gray-300 dark:border-gray-600">
                                              <div 
                                                className={`absolute bottom-0 left-0 right-0 ${t.c}`} 
                                                style={{ height: `${t.v || 0}%` }}
                                              ></div>
                                          </div>
                                          <div className="mt-2 text-xs font-bold text-gray-600 dark:text-gray-400">{t.v}%</div>
                                          <div className="text-[10px] uppercase text-gray-400">{t.l}</div>
                                      </div>
                                  ))}
                              </div>
                          </div>
                      )}

                      {/* Recommendations Widget */}
                      <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-gray-200 dark:border-gray-800 p-5 shadow-sm">
                          <h3 className="text-gray-900 dark:text-white font-medium mb-4 flex items-center">
                              <Shield className="w-5 h-5 mr-2 text-blue-500" />
                              AI Рекомендации и Анализ
                          </h3>
                          <div className="space-y-3">
                              {recommendations.map(rec => (
                                  <div key={rec.id} className="bg-gray-50 dark:bg-black/20 p-3 rounded border border-gray-200 dark:border-gray-700 flex items-start space-x-3">
                                      <AlertTriangle className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                                          rec.severity === 'critical' ? 'text-red-500' : 
                                          rec.severity === 'warning' ? 'text-yellow-500' : 'text-blue-500'
                                      }`} />
                                      <div>
                                          <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{rec.message}</p>
                                          <p className="text-xs text-gray-500 mt-1">Рекомендуемое действие: {rec.action}</p>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      </div>
                  </div>

                  {/* Right Column: Info */}
                  <div className="space-y-6">
                      <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-gray-200 dark:border-gray-800 p-5 shadow-sm">
                          <h3 className="text-gray-900 dark:text-white font-medium mb-4">Информация об устройстве</h3>
                          <div className="space-y-4 text-sm">
                              <div className="flex justify-between border-b border-gray-100 dark:border-gray-700 pb-2">
                                  <span className="text-gray-500">Модель</span>
                                  <span className="text-gray-800 dark:text-gray-300">{equipment.details?.model || 'Неизвестно'}</span>
                              </div>
                              <div className="flex justify-between border-b border-gray-100 dark:border-gray-700 pb-2">
                                  <span className="text-gray-500">Серийный номер</span>
                                  <span className="text-gray-800 dark:text-gray-300">{equipment.details?.serial || 'Н/Д'}</span>
                              </div>
                              <div className="flex justify-between border-b border-gray-100 dark:border-gray-700 pb-2">
                                  <span className="text-gray-500">Прошивка/ОС</span>
                                  <span className="text-gray-800 dark:text-gray-300">{equipment.details?.firmware_version || equipment.details?.os_version || 'Н/Д'}</span>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          )}

          {activeTab === 'ports' && hasPorts && (
              <PortList ports={ports} />
          )}

          {activeTab === 'logs' && (
              <DeviceLogs logs={logs} />
          )}
          
          {activeTab === 'management' && isAdmin && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* Power Controls */}
                  <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                          <Power className="w-5 h-5 mr-2 text-red-500" />
                          Управление питанием
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                          Удаленные операции питания. Эти действия прервут обслуживание.
                      </p>
                      <div className="space-y-3">
                          <button 
                            onClick={() => handleDeviceAction('Перезагрузка устройства')}
                            disabled={!!actionLoading}
                            className="w-full flex items-center justify-center space-x-2 p-3 rounded-lg border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors font-medium"
                          >
                             {actionLoading === 'Перезагрузка устройства' ? <RefreshCw className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
                             <span>{actionLoading === 'Перезагрузка устройства' ? 'Перезагрузка...' : 'Перезагрузка устройства'}</span>
                          </button>
                          
                          {equipment.type !== EquipmentType.SERVER && (
                            <button 
                                onClick={() => handleDeviceAction('Сброс к заводским')}
                                className="w-full flex items-center justify-center space-x-2 p-3 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm"
                            >
                                <Command className="w-4 h-4" />
                                <span>Сброс к заводским (Safeguarded)</span>
                            </button>
                          )}
                      </div>
                  </div>

                  {/* Network Controls */}
                  <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                          <Network className="w-5 h-5 mr-2 text-blue-500" />
                          Сетевой интерфейс
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
                          Операции с интерфейсом управления и PoE.
                      </p>
                      <div className="space-y-3">
                          <button 
                             onClick={() => handleDeviceAction('Сброс сетевого интерфейса')}
                             className="w-full flex items-center justify-center space-x-2 p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors font-medium"
                          >
                             <Activity className="w-4 h-4" />
                             <span>Сброс интерфейса управления</span>
                          </button>
                          <button 
                             onClick={() => handleDeviceAction('Очистка ARP кэша')}
                             className="w-full flex items-center justify-center space-x-2 p-3 rounded-lg border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm"
                          >
                             <Server className="w-4 h-4" />
                             <span>Очистить ARP кэш</span>
                          </button>
                      </div>
                  </div>

                  {/* Firmware/Software */}
                  <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center">
                          <Shield className="w-5 h-5 mr-2 text-green-500" />
                          Прошивка и Безопасность
                      </h3>
                      <div className="mb-6 bg-gray-50 dark:bg-black/20 p-3 rounded text-sm">
                          <div className="flex justify-between mb-1">
                              <span className="text-gray-500">Текущая версия</span>
                              <span className="font-mono text-gray-800 dark:text-gray-200">{equipment.details?.firmware_version || '1.0.0'}</span>
                          </div>
                          <div className="flex justify-between">
                              <span className="text-gray-500">Последняя стабильная</span>
                              <span className="font-mono text-green-600 dark:text-green-400">
                                {equipment.details?.firmware_version ? equipment.details.firmware_version.replace(/(\d)$/, (m) => String(parseInt(m)+1)) : '1.0.1'}
                              </span>
                          </div>
                      </div>
                      <button 
                         onClick={() => handleDeviceAction('Обновление ПО')}
                         className="w-full flex items-center justify-center space-x-2 p-3 rounded-lg bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors font-medium"
                      >
                         <Shield className="w-4 h-4" />
                         <span>Установить обновление</span>
                      </button>
                  </div>
              </div>
          )}

          {activeTab === 'inventory' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                       <h3 className="text-gray-900 dark:text-white font-medium mb-4 flex items-center">
                           <User className="w-5 h-5 mr-2 text-gray-400" />
                           Владение
                       </h3>
                       <div className="space-y-4">
                           <div>
                               <label className="block text-xs uppercase text-gray-500 mb-1">Ответственная команда</label>
                               <input type="text" value={equipment.owner || 'Не назначено'} readOnly className="w-full bg-gray-100 dark:bg-[#111827] border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded px-3 py-2 text-sm" />
                           </div>
                           <div>
                               <label className="block text-xs uppercase text-gray-500 mb-1">Контракт поддержки</label>
                               <input type="text" value="Gold Support (Истекает Дек 2024)" readOnly className="w-full bg-gray-100 dark:bg-[#111827] border border-gray-300 dark:border-gray-700 text-gray-700 dark:text-gray-300 rounded px-3 py-2 text-sm" />
                           </div>
                       </div>
                   </div>

                   <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm">
                       <h3 className="text-gray-900 dark:text-white font-medium mb-4 flex items-center">
                           <FileText className="w-5 h-5 mr-2 text-gray-400" />
                           Документы и Файлы
                       </h3>
                       <div className="space-y-2 mb-4">
                           {equipment.documents?.map((doc, i) => (
                               <div key={i} className="flex items-center justify-between p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded transition-colors cursor-pointer group">
                                   <div className="flex items-center text-sm text-blue-500">
                                       <FileText className="w-4 h-4 mr-2" />
                                       <span className="group-hover:underline">{doc}</span>
                                   </div>
                                   <span className="text-xs text-gray-500">PDF, 2.4MB</span>
                               </div>
                           ))}
                       </div>
                       <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-6 text-center hover:border-gray-400 dark:hover:border-gray-500 transition-colors cursor-pointer bg-gray-50 dark:bg-transparent">
                           <p className="text-gray-500 text-sm">Перетащите файлы сюда или нажмите для загрузки</p>
                       </div>
                   </div>
              </div>
          )}
      </div>
    </div>
  );
};

export default EquipmentDetails;
