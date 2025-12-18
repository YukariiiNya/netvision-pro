
import React, { useState } from 'react';
import { SupportTicket, User, Equipment, TicketStatus, TicketSeverity } from '../types';
import { MessageSquare, AlertCircle, CheckCircle, Clock, Filter, Plus, Search, ChevronRight, FileCode } from 'lucide-react';

interface SupportCenterProps {
  user: User;
  tickets: SupportTicket[];
  equipment: Equipment[];
  onUpdateStatus: (ticketId: string, status: TicketStatus) => void;
  onCreateTicket: (ticket: Omit<SupportTicket, 'id' | 'createdAt' | 'updatedAt' | 'userId' | 'username' | 'status'>) => void;
}

const SupportCenter: React.FC<SupportCenterProps> = ({ user, tickets, equipment, onUpdateStatus, onCreateTicket }) => {
  const [filterStatus, setFilterStatus] = useState<TicketStatus | 'all'>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  
  // New Ticket Form State
  const [newTicketDevice, setNewTicketDevice] = useState('');
  const [newTicketTitle, setNewTicketTitle] = useState('');
  const [newTicketDesc, setNewTicketDesc] = useState('');
  const [newTicketConfig, setNewTicketConfig] = useState('');
  const [newTicketSeverity, setNewTicketSeverity] = useState<TicketSeverity>('low');

  const isAdmin = user.role === 'admin';
  
  const displayedTickets = tickets.filter(t => {
      const matchesUser = isAdmin ? true : t.userId === user.id;
      const matchesStatus = filterStatus === 'all' ? true : t.status === filterStatus;
      return matchesUser && matchesStatus;
  }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const handleCreateSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      const device = equipment.find(eq => eq.id === newTicketDevice);
      if (!device) return;

      onCreateTicket({
          deviceId: device.id,
          deviceName: device.name,
          title: newTicketTitle,
          description: newTicketDesc,
          configSnapshot: newTicketConfig,
          severity: newTicketSeverity
      });
      setIsCreateModalOpen(false);
      // Reset form
      setNewTicketDevice('');
      setNewTicketTitle('');
      setNewTicketDesc('');
      setNewTicketConfig('');
      setNewTicketSeverity('low');
  };

  const handleDeviceSelect = (deviceId: string) => {
      setNewTicketDevice(deviceId);
      // Mock config pre-fill
      const device = equipment.find(e => e.id === deviceId);
      if (device) {
          setNewTicketConfig(`! Configuration for ${device.name}\n! Model: ${device.details?.model || 'Unknown'}\ninterface GigabitEthernet1/0/1\n description Uplink\n switchport mode trunk\n!`);
      }
  };

  const getSeverityColor = (s: TicketSeverity) => {
      switch(s) {
          case 'high': return 'text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400';
          case 'medium': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400';
          case 'low': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30 dark:text-blue-400';
      }
  };

  const getStatusIcon = (s: TicketStatus) => {
      switch(s) {
          case 'new': return <AlertCircle className="w-4 h-4 text-blue-500" />;
          case 'in_progress': return <Clock className="w-4 h-4 text-yellow-500" />;
          case 'resolved': return <CheckCircle className="w-4 h-4 text-green-500" />;
      }
  };

  return (
    <div className="space-y-6">
       {/* Actions Bar */}
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white dark:bg-[#111827] p-4 rounded-lg border border-gray-200 dark:border-gray-800 shadow-sm">
           <div className="flex items-center space-x-2">
               <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
                   <MessageSquare className="w-5 h-5" />
               </div>
               <div>
                   <h2 className="font-bold text-gray-900 dark:text-white">Центр Поддержки</h2>
                   <p className="text-xs text-gray-500">{isAdmin ? 'Входящие заявки пользователей' : 'Мои обращения в техподдержку'}</p>
               </div>
           </div>

           <div className="flex items-center space-x-3 w-full md:w-auto">
               <div className="relative flex-1 md:w-48">
                   <select 
                     value={filterStatus}
                     onChange={(e) => setFilterStatus(e.target.value as any)}
                     className="w-full appearance-none pl-9 pr-4 py-2 bg-gray-50 dark:bg-[#1F2937] border border-gray-200 dark:border-gray-700 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                   >
                       <option value="all">Все статусы</option>
                       <option value="new">Новые</option>
                       <option value="in_progress">В работе</option>
                       <option value="resolved">Решенные</option>
                   </select>
                   <Filter className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
               </div>
               
               {!isAdmin && (
                   <button 
                     onClick={() => setIsCreateModalOpen(true)}
                     className="flex items-center space-x-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
                   >
                       <Plus className="w-4 h-4" />
                       <span>Создать заявку</span>
                   </button>
               )}
           </div>
       </div>

       {/* Ticket List */}
       <div className="bg-white dark:bg-[#111827] rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm">
           {displayedTickets.length === 0 ? (
               <div className="p-12 text-center text-gray-500 dark:text-gray-400">
                   <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
                   <p>Заявки не найдены</p>
               </div>
           ) : (
               <div className="divide-y divide-gray-200 dark:divide-gray-800">
                   {displayedTickets.map(ticket => (
                       <div key={ticket.id} className="p-6 hover:bg-gray-50 dark:hover:bg-[#1F2937]/50 transition-colors group">
                           <div className="flex justify-between items-start mb-2">
                               <div className="flex items-center space-x-3">
                                   <span className={`px-2 py-0.5 text-xs font-bold uppercase rounded ${getSeverityColor(ticket.severity)}`}>
                                       {ticket.severity === 'high' ? 'Высокий' : ticket.severity === 'medium' ? 'Средний' : 'Низкий'}
                                   </span>
                                   <h3 className="font-semibold text-gray-900 dark:text-white text-lg">{ticket.title}</h3>
                               </div>
                               <div className="flex items-center space-x-4">
                                   <span className="text-xs text-gray-500 flex items-center">
                                       <Clock className="w-3 h-3 mr-1" />
                                       {new Date(ticket.createdAt).toLocaleString('ru-RU')}
                                   </span>
                                   {isAdmin && (
                                       <select 
                                         value={ticket.status}
                                         onChange={(e) => onUpdateStatus(ticket.id, e.target.value as TicketStatus)}
                                         className={`text-xs font-medium uppercase tracking-wider py-1 pl-2 pr-6 rounded border-none focus:ring-1 cursor-pointer bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300`}
                                       >
                                           <option value="new">Новая</option>
                                           <option value="in_progress">В работе</option>
                                           <option value="resolved">Решена</option>
                                       </select>
                                   )}
                                   {!isAdmin && (
                                       <div className="flex items-center space-x-1 px-2 py-1 bg-gray-100 dark:bg-gray-800 rounded text-xs uppercase font-bold text-gray-600 dark:text-gray-400">
                                           {getStatusIcon(ticket.status)}
                                           <span>{ticket.status === 'new' ? 'Новая' : ticket.status === 'in_progress' ? 'В работе' : 'Решена'}</span>
                                       </div>
                                   )}
                               </div>
                           </div>
                           
                           <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm">{ticket.description}</p>
                           
                           <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 border-t border-gray-100 dark:border-gray-800 pt-3 mt-3">
                               <div className="flex items-center space-x-1">
                                   <Search className="w-3 h-3" />
                                   <span>Устройство: <span className="font-medium text-gray-900 dark:text-gray-300">{ticket.deviceName}</span></span>
                               </div>
                               {isAdmin && (
                                   <div className="flex items-center space-x-1">
                                       <div className="w-4 h-4 rounded-full bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-[8px] text-white">
                                           {ticket.username.charAt(0).toUpperCase()}
                                       </div>
                                       <span>Отправитель: <span className="font-medium text-gray-900 dark:text-gray-300">{ticket.username}</span></span>
                                   </div>
                               )}
                               {ticket.configSnapshot && (
                                   <div className="flex items-center space-x-1 text-indigo-500 cursor-pointer hover:underline" onClick={() => alert(ticket.configSnapshot)}>
                                       <FileCode className="w-3 h-3" />
                                       <span>Показать конфиг</span>
                                   </div>
                               )}
                           </div>
                       </div>
                   ))}
               </div>
           )}
       </div>

       {/* Create Ticket Modal */}
       {isCreateModalOpen && (
           <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
               <div className="bg-white dark:bg-[#1F2937] rounded-xl shadow-2xl w-full max-w-lg border border-gray-200 dark:border-gray-700 flex flex-col max-h-[90vh]">
                   <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                       <h3 className="text-xl font-bold text-gray-900 dark:text-white">Новая заявка</h3>
                       <p className="text-sm text-gray-500">Опишите проблему с оборудованием</p>
                   </div>
                   
                   <div className="p-6 overflow-y-auto space-y-4">
                       <div>
                           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Устройство</label>
                           <select 
                             value={newTicketDevice}
                             onChange={(e) => handleDeviceSelect(e.target.value)}
                             className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                           >
                               <option value="">Выберите устройство...</option>
                               {equipment.map(e => (
                                   <option key={e.id} value={e.id}>{e.name} ({e.ip_address})</option>
                               ))}
                           </select>
                       </div>

                       <div>
                           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Тема обращения</label>
                           <input 
                             type="text" 
                             value={newTicketTitle}
                             onChange={(e) => setNewTicketTitle(e.target.value)}
                             className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                             placeholder="Например: Не проходит пинг..."
                           />
                       </div>

                       <div className="grid grid-cols-2 gap-4">
                           <div>
                               <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Важность</label>
                               <select 
                                 value={newTicketSeverity}
                                 onChange={(e) => setNewTicketSeverity(e.target.value as any)}
                                 className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white"
                               >
                                   <option value="low">Низкая</option>
                                   <option value="medium">Средняя</option>
                                   <option value="high">Высокая</option>
                               </select>
                           </div>
                       </div>

                       <div>
                           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Описание проблемы</label>
                           <textarea 
                             value={newTicketDesc}
                             onChange={(e) => setNewTicketDesc(e.target.value)}
                             rows={3}
                             className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                             placeholder="Подробности..."
                           />
                       </div>

                       <div>
                           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Конфигурация / Логи (Опционально)</label>
                           <textarea 
                             value={newTicketConfig}
                             onChange={(e) => setNewTicketConfig(e.target.value)}
                             rows={4}
                             className="w-full p-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-lg text-sm font-mono text-xs text-gray-900 dark:text-white focus:ring-blue-500 focus:border-blue-500"
                             placeholder="Вставьте конфиг..."
                           />
                       </div>
                   </div>

                   <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end space-x-3 bg-gray-50 dark:bg-[#111827] rounded-b-xl">
                       <button 
                         onClick={() => setIsCreateModalOpen(false)}
                         className="px-5 py-2.5 rounded-lg text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                       >
                           Отмена
                       </button>
                       <button 
                         onClick={handleCreateSubmit}
                         disabled={!newTicketTitle || !newTicketDevice || !newTicketDesc}
                         className="px-5 py-2.5 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-blue-500/30"
                       >
                           Отправить заявку
                       </button>
                   </div>
               </div>
           </div>
       )}
    </div>
  );
};

export default SupportCenter;
