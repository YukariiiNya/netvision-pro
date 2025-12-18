import React, { useState } from 'react';
import { DeviceLog } from '../types';
import { Search, Download, Terminal } from 'lucide-react';

interface DeviceLogsProps {
  logs: DeviceLog[];
}

const DeviceLogs: React.FC<DeviceLogsProps> = ({ logs }) => {
  const [filter, setFilter] = useState('');

  const filteredLogs = logs.filter(log => 
    log.message.toLowerCase().includes(filter.toLowerCase()) || 
    log.source.toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="relative w-64">
           <span className="absolute inset-y-0 left-0 pl-2 flex items-center pointer-events-none">
             <Search className="h-4 w-4 text-gray-500" />
           </span>
           <input 
             type="text" 
             value={filter}
             onChange={(e) => setFilter(e.target.value)}
             placeholder="Поиск логов..." 
             className="block w-full pl-8 pr-3 py-1.5 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-[#111827] text-gray-900 dark:text-gray-300 placeholder-gray-500 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-colors"
           />
        </div>
        <button className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white px-3 py-1.5 border border-gray-300 dark:border-gray-700 rounded hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors text-sm bg-white dark:bg-transparent">
          <Download className="w-4 h-4" />
          <span>Экспорт CSV</span>
        </button>
      </div>

      <div className="bg-gray-50 dark:bg-[#0f1115] rounded-lg border border-gray-200 dark:border-gray-800 font-mono text-sm h-96 overflow-y-auto p-4 shadow-inner transition-colors">
        {filteredLogs.map((log) => (
          <div key={log.id} className="flex space-x-4 py-1 hover:bg-gray-200 dark:hover:bg-white/5 px-2 rounded transition-colors">
            <span className="text-gray-500 w-36 flex-shrink-0 text-xs mt-0.5">{log.timestamp.split('T')[1].replace('Z','')}</span>
            <div className="w-16 flex-shrink-0">
               <span className={`text-xs uppercase font-bold ${
                   log.severity === 'critical' ? 'text-red-600 dark:text-red-500' :
                   log.severity === 'warning' ? 'text-yellow-600 dark:text-yellow-500' : 'text-blue-600 dark:text-blue-500'
               }`}>
                 [{log.severity.substring(0,4)}]
               </span>
            </div>
            <div className="w-20 flex-shrink-0 text-gray-600 dark:text-gray-400 text-xs">
                {log.source.toUpperCase()}
            </div>
            <span className="text-gray-800 dark:text-gray-300 break-all">{log.message}</span>
          </div>
        ))}
        {filteredLogs.length === 0 && (
            <div className="text-center text-gray-500 py-10">По вашему запросу ничего не найдено.</div>
        )}
      </div>
    </div>
  );
};

export default DeviceLogs;