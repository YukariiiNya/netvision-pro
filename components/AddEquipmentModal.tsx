import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Server, Router, Network, Printer, Monitor, AlertCircle, CheckCircle, Loader, ChevronDown, Plus } from 'lucide-react';
import { Equipment, EquipmentType, EquipmentStatus } from '../types';
import { modalVariants, overlayVariants } from '../hooks/useAnimations';

interface AddEquipmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (equipment: Equipment) => Promise<void>;
}

// Предустановленные списки для Zabbix
const PRESET_TAGS = [
  { name: 'Environment', values: ['Production', 'Development', 'Testing', 'Staging'] },
  { name: 'Priority', values: ['Critical', 'High', 'Medium', 'Low'] },
  { name: 'Department', values: ['IT', 'Finance', 'HR', 'Sales', 'Marketing', 'Operations'] },
  { name: 'Location', values: ['Серверная 1', 'Серверная 2', 'Офис', 'Склад', 'Филиал'] },
  { name: 'Monitoring', values: ['Full', 'Basic', 'Minimal', 'Custom'] },
  { name: 'SLA', values: ['24/7', 'Business Hours', 'Best Effort'] },
  { name: 'Backup', values: ['Daily', 'Weekly', 'Monthly', 'None'] },
];

const PRESET_LOCATIONS = [
  'Серверная 1, Стойка A',
  'Серверная 1, Стойка B',
  'Серверная 2, Стойка A',
  'Серверная 2, Стойка B',
  'Офис 101',
  'Офис 102',
  'Офис 201',
  'Офис 202',
  'Склад',
  'Ресепшн',
  'Переговорная 1',
  'Переговорная 2',
  'Филиал - Центр',
  'Филиал - Север',
];

const PRESET_OWNERS = [
  'Отдел ИТ',
  'Отдел разработки',
  'Отдел продаж',
  'Бухгалтерия',
  'HR отдел',
  'Отдел маркетинга',
  'Служба безопасности',
  'Администрация',
];

const PRESET_MODELS: Record<string, string[]> = {
  [EquipmentType.SWITCH]: [
    'Cisco Catalyst 9500',
    'Cisco Catalyst 9300',
    'Cisco Catalyst 2960',
    'HP ProCurve 2920',
    'HP Aruba 2930F',
    'Juniper EX4300',
    'D-Link DGS-1510',
    'MikroTik CRS326',
    'Huawei S5720',
  ],
  [EquipmentType.ROUTER]: [
    'Cisco ISR 4331',
    'Cisco ISR 4451',
    'Cisco ASR 1001-X',
    'Juniper MX204',
    'MikroTik CCR1036',
    'MikroTik RB4011',
    'Huawei AR6280',
    'Ubiquiti EdgeRouter',
  ],
  [EquipmentType.SERVER]: [
    'Dell PowerEdge R740',
    'Dell PowerEdge R640',
    'HP ProLiant DL380 Gen10',
    'HP ProLiant DL360 Gen10',
    'Lenovo ThinkSystem SR650',
    'Supermicro SuperServer',
    'IBM Power System',
  ],
  [EquipmentType.PRINTER]: [
    'HP LaserJet Pro M404',
    'HP LaserJet Enterprise M507',
    'HP Color LaserJet Pro M454',
    'Canon imageRUNNER C3226',
    'Xerox VersaLink C405',
    'Kyocera ECOSYS M3145',
    'Brother HL-L5200DW',
    'Epson WorkForce Pro',
  ],
  [EquipmentType.COMPUTER]: [
    'Dell OptiPlex 7090',
    'Dell Precision 3640',
    'HP ProDesk 400 G7',
    'HP EliteDesk 800 G6',
    'Lenovo ThinkCentre M920',
    'Apple Mac Mini M2',
    'Apple iMac 24"',
    'Custom Build PC',
  ],
};

const PRESET_OS = [
  'Windows Server 2022',
  'Windows Server 2019',
  'Windows 11 Pro',
  'Windows 10 Pro',
  'Ubuntu 22.04 LTS',
  'Ubuntu 20.04 LTS',
  'CentOS 8',
  'Red Hat Enterprise Linux 8',
  'Debian 11',
  'macOS Ventura',
  'IOS XE 17.x',
  'NX-OS 9.x',
  'RouterOS 7.x',
];

const AddEquipmentModal: React.FC<AddEquipmentModalProps> = ({ isOpen, onClose, onAdd }) => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    inventory_number: '',
    type: EquipmentType.SWITCH,
    location: '',
    ip_address: '',
    owner: '',
    model: '',
    serial: '',
    firmware_version: '',
    os_version: '',
    addToZabbix: true,
    tags: [] as Array<{ name: string; value: string }>
  });
  
  const [selectedTagName, setSelectedTagName] = useState('');
  const [selectedTagValue, setSelectedTagValue] = useState('');
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [showOwnerDropdown, setShowOwnerDropdown] = useState(false);
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [showOsDropdown, setShowOsDropdown] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const equipmentTypes = [
    { value: EquipmentType.SWITCH, label: 'Коммутатор', icon: Network, color: 'text-red-500', bg: 'bg-red-50' },
    { value: EquipmentType.ROUTER, label: 'Маршрутизатор', icon: Router, color: 'text-green-500', bg: 'bg-green-50' },
    { value: EquipmentType.SERVER, label: 'Сервер', icon: Server, color: 'text-yellow-500', bg: 'bg-yellow-50' },
    { value: EquipmentType.PRINTER, label: 'Принтер', icon: Printer, color: 'text-purple-500', bg: 'bg-purple-50' },
    { value: EquipmentType.COMPUTER, label: 'Компьютер', icon: Monitor, color: 'text-blue-500', bg: 'bg-blue-50' },
  ];

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name || formData.name.length < 3) {
      newErrors.name = 'Имя должно быть не менее 3 символов';
    }
    if (!formData.inventory_number) {
      newErrors.inventory_number = 'Инвентарный номер обязателен';
    }
    if (!formData.ip_address || !/^(\d{1,3}\.){3}\d{1,3}$/.test(formData.ip_address)) {
      newErrors.ip_address = 'Введите корректный IP адрес';
    }
    if (!formData.location) {
      newErrors.location = 'Укажите местоположение';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) setStep(2);
  };

  const handleAddTag = () => {
    if (selectedTagName && selectedTagValue) {
      const exists = formData.tags.some(t => t.name === selectedTagName);
      if (!exists) {
        setFormData({
          ...formData,
          tags: [...formData.tags, { name: selectedTagName, value: selectedTagValue }]
        });
      }
      setSelectedTagName('');
      setSelectedTagValue('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const newEquipment: Equipment & { tags?: Array<{ name: string; value: string }> } = {
      id: `eq-${Date.now()}`,
      name: formData.name,
      inventory_number: formData.inventory_number,
      type: formData.type,
      location: formData.location,
      ip_address: formData.ip_address,
      zabbix_hostid: null,
      status: EquipmentStatus.OK,
      metrics: { cpu: 0, memory: 0, latency: 0, uptime: 0, temperature: 0 },
      details: {
        model: formData.model || undefined,
        serial: formData.serial || undefined,
        firmware_version: formData.firmware_version || undefined,
        os_version: formData.os_version || undefined
      },
      owner: formData.owner || undefined,
      documents: [],
      last_updated: new Date().toISOString(),
      tags: formData.tags
    };
    try {
      await onAdd(newEquipment);
      handleClose();
    } catch (error) {
      console.error('Ошибка добавления устройства:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setFormData({
      name: '', inventory_number: '', type: EquipmentType.SWITCH, location: '',
      ip_address: '', owner: '', model: '', serial: '', firmware_version: '',
      os_version: '', addToZabbix: true, tags: []
    });
    setSelectedTagName('');
    setSelectedTagValue('');
    setErrors({});
    onClose();
  };

  const availableTagValues = PRESET_TAGS.find(t => t.name === selectedTagName)?.values || [];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
          onClick={handleClose}
        >
          <motion.div
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-2xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden max-h-[90vh] overflow-y-auto"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#E53935] to-[#DC2626] p-6 text-white sticky top-0 z-10">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold">Добавить устройство</h3>
                  <p className="text-red-100 text-sm mt-1">
                    {step === 1 ? 'Основная информация' : 'Дополнительные параметры'}
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={handleClose}
                  className="text-white/80 hover:text-white"
                >
                  <X className="w-6 h-6" />
                </motion.button>
              </div>
              <div className="mt-6 flex items-center space-x-2">
                <div className={`flex-1 h-2 rounded-full ${step >= 1 ? 'bg-white' : 'bg-white/30'}`} />
                <div className={`flex-1 h-2 rounded-full ${step >= 2 ? 'bg-white' : 'bg-white/30'}`} />
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6">
              {step === 1 ? (
                <div className="space-y-5">
                  {/* Equipment Type */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Тип устройства *</label>
                    <div className="grid grid-cols-5 gap-3">
                      {equipmentTypes.map((type) => (
                        <motion.button
                          key={type.value}
                          type="button"
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => setFormData({ ...formData, type: type.value, model: '' })}
                          className={`p-4 rounded-xl border-2 transition-all ${
                            formData.type === type.value
                              ? 'border-[#E53935] bg-red-50 dark:bg-red-900/20'
                              : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                          }`}
                        >
                          <type.icon className={`w-8 h-8 mx-auto mb-2 ${formData.type === type.value ? 'text-[#E53935]' : 'text-gray-400'}`} />
                          <p className={`text-xs font-medium ${formData.type === type.value ? 'text-[#DC2626] dark:text-red-400' : 'text-gray-600 dark:text-gray-400'}`}>
                            {type.label}
                          </p>
                        </motion.button>
                      ))}
                    </div>
                  </div>

                  {/* Name */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Имя устройства *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-2 ${errors.name ? 'border-red-500' : 'border-gray-200 dark:border-gray-700'} rounded-xl focus:ring-2 focus:ring-[#E53935] focus:border-transparent outline-none transition-all text-gray-900 dark:text-white placeholder-gray-400`}
                      placeholder="Core-Switch-01"
                    />
                    {errors.name && <p className="mt-2 text-xs text-red-500 flex items-center space-x-1"><AlertCircle className="w-3 h-3" /><span>{errors.name}</span></p>}
                  </div>

                  {/* Inventory & IP */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Инвентарный номер *</label>
                      <input
                        type="text"
                        value={formData.inventory_number}
                        onChange={(e) => setFormData({ ...formData, inventory_number: e.target.value })}
                        className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-2 ${errors.inventory_number ? 'border-red-500' : 'border-gray-200 dark:border-gray-700'} rounded-xl focus:ring-2 focus:ring-[#E53935] focus:border-transparent outline-none transition-all text-gray-900 dark:text-white placeholder-gray-400`}
                        placeholder="INV-1001"
                      />
                      {errors.inventory_number && <p className="mt-2 text-xs text-red-500 flex items-center space-x-1"><AlertCircle className="w-3 h-3" /><span>{errors.inventory_number}</span></p>}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">IP адрес *</label>
                      <input
                        type="text"
                        value={formData.ip_address}
                        onChange={(e) => setFormData({ ...formData, ip_address: e.target.value })}
                        className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-2 ${errors.ip_address ? 'border-red-500' : 'border-gray-200 dark:border-gray-700'} rounded-xl focus:ring-2 focus:ring-[#E53935] focus:border-transparent outline-none transition-all text-gray-900 dark:text-white placeholder-gray-400 font-mono`}
                        placeholder="192.168.1.1"
                      />
                      {errors.ip_address && <p className="mt-2 text-xs text-red-500 flex items-center space-x-1"><AlertCircle className="w-3 h-3" /><span>{errors.ip_address}</span></p>}
                    </div>
                  </div>

                  {/* Location Dropdown */}
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Местоположение *</label>
                    <div
                      onClick={() => setShowLocationDropdown(!showLocationDropdown)}
                      className={`w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-2 ${errors.location ? 'border-red-500' : 'border-gray-200 dark:border-gray-700'} rounded-xl cursor-pointer flex justify-between items-center text-gray-900 dark:text-white`}
                    >
                      <span className={formData.location ? '' : 'text-gray-400'}>{formData.location || 'Выберите местоположение'}</span>
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    </div>
                    {showLocationDropdown && (
                      <div className="absolute z-20 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                        {PRESET_LOCATIONS.map((loc) => (
                          <div
                            key={loc}
                            onClick={() => { setFormData({ ...formData, location: loc }); setShowLocationDropdown(false); }}
                            className="px-4 py-2 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer text-gray-900 dark:text-white text-sm"
                          >
                            {loc}
                          </div>
                        ))}
                      </div>
                    )}
                    {errors.location && <p className="mt-2 text-xs text-red-500 flex items-center space-x-1"><AlertCircle className="w-3 h-3" /><span>{errors.location}</span></p>}
                  </div>

                  {/* Buttons */}
                  <div className="flex space-x-3 pt-4">
                    <motion.button type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleClose}
                      className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                      Отмена
                    </motion.button>
                    <motion.button type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleNext}
                      className="flex-1 py-3 bg-gradient-to-r from-[#E53935] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] text-white font-semibold rounded-xl shadow-lg shadow-[#E53935]/30 transition-all">
                      Далее →
                    </motion.button>
                  </div>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Owner Dropdown */}
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Владелец / Отдел</label>
                    <div
                      onClick={() => setShowOwnerDropdown(!showOwnerDropdown)}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer flex justify-between items-center text-gray-900 dark:text-white"
                    >
                      <span className={formData.owner ? '' : 'text-gray-400'}>{formData.owner || 'Выберите отдел'}</span>
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    </div>
                    {showOwnerDropdown && (
                      <div className="absolute z-20 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                        {PRESET_OWNERS.map((owner) => (
                          <div key={owner} onClick={() => { setFormData({ ...formData, owner }); setShowOwnerDropdown(false); }}
                            className="px-4 py-2 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer text-gray-900 dark:text-white text-sm">
                            {owner}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Model & Serial */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="relative">
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Модель</label>
                      <div
                        onClick={() => setShowModelDropdown(!showModelDropdown)}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer flex justify-between items-center text-gray-900 dark:text-white"
                      >
                        <span className={formData.model ? '' : 'text-gray-400'}>{formData.model || 'Выберите модель'}</span>
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      </div>
                      {showModelDropdown && (
                        <div className="absolute z-20 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                          {(PRESET_MODELS[formData.type] || []).map((model) => (
                            <div key={model} onClick={() => { setFormData({ ...formData, model }); setShowModelDropdown(false); }}
                              className="px-4 py-2 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer text-gray-900 dark:text-white text-sm">
                              {model}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Серийный номер</label>
                      <input type="text" value={formData.serial} onChange={(e) => setFormData({ ...formData, serial: e.target.value })}
                        className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-[#E53935] focus:border-transparent outline-none transition-all text-gray-900 dark:text-white placeholder-gray-400 font-mono"
                        placeholder="FDO23410X" />
                    </div>
                  </div>

                  {/* OS Dropdown */}
                  <div className="relative">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Операционная система</label>
                    <div
                      onClick={() => setShowOsDropdown(!showOsDropdown)}
                      className="w-full px-4 py-3 bg-gray-50 dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl cursor-pointer flex justify-between items-center text-gray-900 dark:text-white"
                    >
                      <span className={formData.os_version ? '' : 'text-gray-400'}>{formData.os_version || 'Выберите ОС'}</span>
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    </div>
                    {showOsDropdown && (
                      <div className="absolute z-20 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg max-h-48 overflow-y-auto">
                        {PRESET_OS.map((os) => (
                          <div key={os} onClick={() => { setFormData({ ...formData, os_version: os }); setShowOsDropdown(false); }}
                            className="px-4 py-2 hover:bg-red-50 dark:hover:bg-red-900/20 cursor-pointer text-gray-900 dark:text-white text-sm">
                            {os}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Tags Section */}
                  <div className="bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 rounded-xl p-4">
                    <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Теги Zabbix</label>
                    <div className="grid grid-cols-3 gap-2 mb-3">
                      <select
                        value={selectedTagName}
                        onChange={(e) => { setSelectedTagName(e.target.value); setSelectedTagValue(''); }}
                        className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white"
                      >
                        <option value="">Выберите тег</option>
                        {PRESET_TAGS.map((tag) => (
                          <option key={tag.name} value={tag.name}>{tag.name}</option>
                        ))}
                      </select>
                      <select
                        value={selectedTagValue}
                        onChange={(e) => setSelectedTagValue(e.target.value)}
                        disabled={!selectedTagName}
                        className="px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-900 dark:text-white disabled:opacity-50"
                      >
                        <option value="">Значение</option>
                        {availableTagValues.map((val) => (
                          <option key={val} value={val}>{val}</option>
                        ))}
                      </select>
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleAddTag}
                        disabled={!selectedTagName || !selectedTagValue}
                        className="px-4 py-2 bg-[#E53935] text-white rounded-lg hover:bg-[#DC2626] text-sm font-medium disabled:opacity-50 flex items-center justify-center"
                      >
                        <Plus className="w-4 h-4 mr-1" /> Добавить
                      </motion.button>
                    </div>
                    {formData.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {formData.tags.map((tag, index) => (
                          <span key={index} className="inline-flex items-center px-3 py-1 bg-red-100 dark:bg-red-900/30 text-[#B91C1C] dark:text-red-300 rounded-full text-xs font-medium">
                            {tag.name}: {tag.value}
                            <button type="button" onClick={() => setFormData({ ...formData, tags: formData.tags.filter((_, i) => i !== index) })}
                              className="ml-2 text-[#E53935] hover:text-[#B91C1C]">×</button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Add to Zabbix */}
                  <div className="bg-green-50 dark:bg-green-900/20 border-2 border-green-200 dark:border-green-800 rounded-xl p-4">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input type="checkbox" checked={formData.addToZabbix} onChange={(e) => setFormData({ ...formData, addToZabbix: e.target.checked })}
                        className="w-5 h-5 text-[#E53935] border-gray-300 rounded focus:ring-[#E53935]" />
                      <div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">Добавить в Zabbix</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">Автоматически создать хост в Zabbix для мониторинга</p>
                      </div>
                    </label>
                  </div>

                  {/* Buttons */}
                  <div className="flex space-x-3 pt-4">
                    <motion.button type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => setStep(1)}
                      className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                      ← Назад
                    </motion.button>
                    <motion.button type="submit" disabled={isSubmitting} whileHover={{ scale: isSubmitting ? 1 : 1.02 }} whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
                      className="flex-1 py-3 bg-gradient-to-r from-[#E53935] to-[#DC2626] hover:from-[#DC2626] hover:to-[#B91C1C] text-white font-semibold rounded-xl shadow-lg shadow-[#E53935]/30 transition-all disabled:opacity-50 flex items-center justify-center space-x-2">
                      {isSubmitting ? (<><Loader className="w-5 h-5 animate-spin" /><span>Добавление...</span></>) : (<><CheckCircle className="w-5 h-5" /><span>Добавить устройство</span></>)}
                    </motion.button>
                  </div>
                </div>
              )}
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default AddEquipmentModal;
