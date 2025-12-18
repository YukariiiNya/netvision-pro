
import React from 'react';
import { Bell, Mail, Smartphone, AlertTriangle } from 'lucide-react';

const NotificationSettings: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
       <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm transition-colors">
          <div className="flex items-center space-x-3 mb-6">
             <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                 <Bell className="w-6 h-6 text-blue-600 dark:text-blue-400" />
             </div>
             <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Каналы уведомлений</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Настройте способы получения критических ошибок системы.</p>
             </div>
          </div>

          <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#111827] rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-3">
                      <Mail className="w-5 h-5 text-gray-400" />
                      <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Email Уведомления</p>
                          <p className="text-xs text-gray-500">Отправлять на admin@netvision.com</p>
                      </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-300 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
              </div>

              <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-[#111827] rounded-lg border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center space-x-3">
                      <Smartphone className="w-5 h-5 text-gray-400" />
                      <div>
                          <p className="text-sm font-medium text-gray-900 dark:text-white">Telegram / SMS</p>
                          <p className="text-xs text-gray-500">Пуш в канал #ops-errors</p>
                      </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                      <input type="checkbox" className="sr-only peer" defaultChecked />
                      <div className="w-11 h-6 bg-gray-300 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
              </div>
          </div>
       </div>

       <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-gray-200 dark:border-gray-800 p-6 shadow-sm transition-colors">
          <div className="flex items-center space-x-3 mb-6">
             <div className="p-2 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg">
                 <AlertTriangle className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
             </div>
             <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">Настройка Порогов</h2>
                <p className="text-sm text-gray-500 dark:text-gray-400">Определите условия для срабатывания триггеров ошибок.</p>
             </div>
          </div>
       </div>
    </div>
  );
};

export default NotificationSettings;
