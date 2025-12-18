import React, { useState } from 'react';
import { Port } from '../types';
import { Network, Activity, AlertCircle, ArrowUpCircle, ArrowDownCircle, Settings, Power } from 'lucide-react';

interface PortListProps {
  ports: Port[];
}

const PortList: React.FC<PortListProps> = ({ ports: initialPorts }) => {
  const [ports, setPorts] = useState(initialPorts);

  const togglePort = (id: string) => {
    setPorts(ports.map(p => {
        if (p.id === id) {
            // Simulate action
            const newStatus = p.status === 'up' ? 'down' : 'up';
            return { ...p, status: newStatus };
        }
        return p;
    }));
  };

  const changeVlan = (id: string) => {
      const newVlan = prompt("Введите новый VLAN ID:");
      if (newVlan) {
          setPorts(ports.map(p => p.id === id ? { ...p, vlan: newVlan } : p));
      }
  };

  return (
    <div className="bg-white dark:bg-[#1F2937] rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden shadow-sm transition-colors">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
          <thead className="bg-gray-50 dark:bg-[#111827] text-xs uppercase text-gray-500 font-medium border-b border-gray-200 dark:border-gray-800">
            <tr>
              <th className="px-6 py-3">Порт</th>
              <th className="px-6 py-3">Статус</th>
              <th className="px-6 py-3">Скорость</th>
              <th className="px-6 py-3">Тип</th>
              <th className="px-6 py-3">VLAN</th>
              <th className="px-6 py-3">PoE</th>
              <th className="px-6 py-3">Ошибки</th>
              <th className="px-6 py-3 text-right">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
            {ports.map((port) => (
              <tr key={port.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <td className="px-6 py-4 font-mono text-gray-900 dark:text-white">{port.name}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center space-x-2">
                    {port.status === 'up' ? (
                      <ArrowUpCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <ArrowDownCircle className="w-4 h-4 text-red-500" />
                    )}
                    <span className={port.status === 'up' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}>
                      {port.status.toUpperCase()}
                    </span>
                  </div>
                </td>
                <td className="px-6 py-4">{port.speed}</td>
                <td className="px-6 py-4 capitalize">
                   <span className={`px-2 py-0.5 rounded text-xs border ${
                       port.type === 'fiber' 
                         ? 'bg-indigo-100 text-indigo-700 border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-800' 
                         : 'bg-orange-100 text-orange-700 border-orange-200 dark:bg-orange-900/30 dark:text-orange-400 dark:border-orange-800'
                   }`}>
                       {port.type}
                   </span>
                </td>
                <td className="px-6 py-4 font-mono text-xs cursor-pointer hover:text-blue-500" onClick={() => changeVlan(port.id)}>
                    {port.vlan}
                </td>
                <td className="px-6 py-4">
                    {port.poe_status ? (
                        <span className={`text-xs px-2 py-0.5 rounded ${
                            port.poe_status === 'on' ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' :
                            port.poe_status === 'fault' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400' :
                            'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400'
                        }`}>
                            {port.poe_status.toUpperCase()}
                        </span>
                    ) : <span className="text-gray-400">-</span>}
                </td>
                <td className="px-6 py-4">
                  {port.errors > 0 ? (
                    <div className="flex items-center text-red-500 space-x-1">
                      <AlertCircle className="w-4 h-4" />
                      <span>{port.errors}</span>
                    </div>
                  ) : (
                    <span className="text-gray-400">0</span>
                  )}
                </td>
                <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end space-x-2">
                        <button 
                            onClick={() => togglePort(port.id)}
                            className={`p-1.5 rounded-md transition-colors ${
                                port.status === 'up' 
                                ? 'text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20' 
                                : 'text-gray-400 hover:text-green-500 hover:bg-green-50 dark:hover:bg-green-900/20'
                            }`}
                            title={port.status === 'up' ? "Отключить порт" : "Включить порт"}
                        >
                            <Power className="w-4 h-4" />
                        </button>
                        <button 
                            onClick={() => changeVlan(port.id)}
                            className="p-1.5 rounded-md text-gray-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                            title="Настроить VLAN"
                        >
                            <Settings className="w-4 h-4" />
                        </button>
                    </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PortList;