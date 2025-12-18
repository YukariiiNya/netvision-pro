
import React from 'react';
import { motion } from 'framer-motion';
import { Equipment, EquipmentStatus } from '../types';
import { MoreHorizontal } from 'lucide-react';
import { listItemVariants } from '../hooks/useAnimations';

interface EquipmentTableProps {
  items: Equipment[];
  onEdit: (item: Equipment) => void;
}

const EquipmentTable: React.FC<EquipmentTableProps> = ({ items, onEdit }) => {
  const getStatusColor = (status: EquipmentStatus) => {
    switch (status) {
      case EquipmentStatus.OK: return 'bg-green-500 shadow-green-200';
      case EquipmentStatus.WARNING: return 'bg-yellow-500 shadow-yellow-200';
      case EquipmentStatus.CRITICAL: return 'bg-red-500 shadow-red-200';
      default: return 'bg-gray-400';
    }
  };

  return (
    <div className="bg-white dark:bg-[#111827] rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 dark:bg-[#1F2937] text-xs uppercase text-gray-400 font-bold tracking-wider">
            <tr>
              <th className="px-6 py-4 pl-8">Имя устройства</th>
              <th className="px-6 py-4">IP Адрес</th>
              <th className="px-6 py-4">Загрузка</th>
              <th className="px-6 py-4">Память</th>
              <th className="px-6 py-4">Статус</th>
              <th className="px-6 py-4 text-right pr-8">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {items.map((item, index) => (
              <motion.tr 
                key={item.id} 
                variants={listItemVariants}
                initial="hidden"
                animate="visible"
                custom={index}
                className="hover:bg-gray-50 dark:hover:bg-gray-800/40 transition-colors group"
              >
                <td className="px-6 py-5 pl-8 whitespace-nowrap">
                  <span className="font-bold text-gray-800 dark:text-gray-200">{item.name}</span>
                  <div className="text-xs text-gray-400 mt-0.5">{item.type}</div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-gray-500 font-mono text-xs">
                  {item.ip_address}
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                   <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full ${item.metrics.cpu > 80 ? 'bg-red-500' : 'bg-blue-500'}`} style={{width: `${item.metrics.cpu}%`}}></div>
                   </div>
                   <div className="text-xs text-gray-400 mt-1 font-medium">{item.metrics.cpu}%</div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-gray-500">
                  {Math.round(item.metrics.memory / 100 * 16 * 10) / 10} GB
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center">
                        <span className={`w-2 h-2 rounded-full mr-2 ${getStatusColor(item.status)}`}></span>
                        <span className="text-xs font-bold text-gray-600 dark:text-gray-400 uppercase">{item.status}</span>
                    </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-right pr-8">
                  <motion.button 
                    onClick={() => onEdit(item)}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="text-gray-400 hover:text-blue-600 p-2 hover:bg-blue-50 rounded-lg transition-colors"
                  >
                    <MoreHorizontal className="w-4 h-4" />
                  </motion.button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EquipmentTable;
