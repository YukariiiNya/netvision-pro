import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, FileJson, FileText, Database, Check } from 'lucide-react';
import { Equipment, User, Alert, SupportTicket } from '../types';

interface ExportDataProps {
  equipment: Equipment[];
  users: User[];
  alerts: Alert[];
  tickets: SupportTicket[];
}

const ExportData: React.FC<ExportDataProps> = ({ equipment, users, alerts, tickets }) => {
  const [exportStatus, setExportStatus] = useState<string>('');

  const exportToJSON = (data: any, filename: string) => {
    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    setExportStatus(`✅ ${filename} экспортирован`);
    setTimeout(() => setExportStatus(''), 3000);
  };

  const exportToCSV = (data: any[], filename: string) => {
    if (data.length === 0) {
      setExportStatus('⚠️ Нет данных для экспорта');
      setTimeout(() => setExportStatus(''), 3000);
      return;
    }

    const headers = Object.keys(data[0]);
    const csvRows = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = row[header];
          if (typeof value === 'object') return JSON.stringify(value);
          return `"${String(value).replace(/"/g, '""')}"`;
        }).join(',')
      )
    ];

    const csv = csvRows.join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
    setExportStatus(`✅ ${filename} экспортирован`);
    setTimeout(() => setExportStatus(''), 3000);
  };

  const exportAll = () => {
    const allData = {
      equipment,
      users: users.map(u => ({ ...u, password: undefined })),
      alerts,
      tickets,
      exportDate: new Date().toISOString(),
      version: '1.0'
    };
    exportToJSON(allData, `netvision-backup-${Date.now()}.json`);
  };

  const exportCards = [
    {
      title: 'Устройства',
      count: equipment.length,
      icon: <Database className="w-6 h-6" />,
      color: 'from-blue-500 to-blue-600',
      onExportJSON: () => exportToJSON(equipment, `equipment-${Date.now()}.json`),
      onExportCSV: () => exportToCSV(equipment, `equipment-${Date.now()}.csv`)
    },
    {
      title: 'Пользователи',
      count: users.length,
      icon: <Database className="w-6 h-6" />,
      color: 'from-purple-500 to-purple-600',
      onExportJSON: () => exportToJSON(
        users.map(u => ({ ...u, password: undefined })), 
        `users-${Date.now()}.json`
      ),
      onExportCSV: () => exportToCSV(
        users.map(u => ({ ...u, password: undefined })), 
        `users-${Date.now()}.csv`
      )
    },
    {
      title: 'Алерты',
      count: alerts.length,
      icon: <Database className="w-6 h-6" />,
      color: 'from-red-500 to-red-600',
      onExportJSON: () => exportToJSON(alerts, `alerts-${Date.now()}.json`),
      onExportCSV: () => exportToCSV(alerts, `alerts-${Date.now()}.csv`)
    },
    {
      title: 'Тикеты',
      count: tickets.length,
      icon: <Database className="w-6 h-6" />,
      color: 'from-green-500 to-green-600',
      onExportJSON: () => exportToJSON(tickets, `tickets-${Date.now()}.json`),
      onExportCSV: () => exportToCSV(tickets, `tickets-${Date.now()}.csv`)
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Экспорт данных</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            Экспортируйте данные в JSON или CSV формате
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={exportAll}
          className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white px-6 py-3 rounded-xl font-medium shadow-lg shadow-orange-500/30 transition-all"
        >
          <Download className="w-5 h-5" />
          <span>Экспортировать всё</span>
        </motion.button>
      </div>

      {exportStatus && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl p-4 flex items-center space-x-3"
        >
          <Check className="w-5 h-5 text-green-600" />
          <span className="text-green-800 dark:text-green-200 font-medium">{exportStatus}</span>
        </motion.div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {exportCards.map((card, index) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ y: -8, boxShadow: '0 20px 40px rgba(0,0,0,0.15)' }}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-lg hover:shadow-2xl transition-all duration-300"
          >
            <motion.div 
              whileHover={{ rotate: [0, -10, 10, -10, 0], scale: 1.1 }}
              transition={{ duration: 0.5 }}
              className={`w-14 h-14 bg-gradient-to-br ${card.color} rounded-xl flex items-center justify-center text-white mb-4 shadow-lg`}
            >
              {card.icon}
            </motion.div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">{card.title}</h3>
            <motion.p 
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ delay: index * 0.1 + 0.2, type: 'spring' }}
              className="text-4xl font-extrabold bg-gradient-to-r from-orange-500 to-orange-600 bg-clip-text text-transparent mb-4"
            >
              {card.count}
            </motion.p>
            
            <div className="space-y-2">
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)' }}
                whileTap={{ scale: 0.95 }}
                onClick={card.onExportJSON}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-4 py-2.5 rounded-xl font-semibold shadow-md transition-all"
              >
                <FileJson className="w-4 h-4" />
                <span>JSON</span>
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05, boxShadow: '0 4px 12px rgba(34, 197, 94, 0.3)' }}
                whileTap={{ scale: 0.95 }}
                onClick={card.onExportCSV}
                className="w-full flex items-center justify-center space-x-2 bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-4 py-2.5 rounded-xl font-semibold shadow-md transition-all"
              >
                <FileText className="w-4 h-4" />
                <span>CSV</span>
              </motion.button>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
        <h3 className="text-lg font-bold text-blue-900 dark:text-blue-100 mb-3">ℹ️ Информация</h3>
        <ul className="space-y-2 text-sm text-blue-800 dark:text-blue-200">
          <li>• <strong>JSON</strong> - полный экспорт со всеми данными и структурой</li>
          <li>• <strong>CSV</strong> - табличный формат для Excel/Google Sheets</li>
          <li>• <strong>Экспортировать всё</strong> - создает полный бэкап всей системы</li>
          <li>• Пароли пользователей не экспортируются из соображений безопасности</li>
        </ul>
      </div>
    </div>
  );
};

export default ExportData;
