import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, UserPlus, Shield, Trash2, Edit, Search, X, AlertCircle, Users, RefreshCw, Server, Eye, Settings } from 'lucide-react';
import { User as UserType } from '../types';
import { modalVariants, overlayVariants } from '../hooks/useAnimations';

interface UserManagementProps {
  users: UserType[];
  onCreateUser: (user: Omit<UserType, 'id'> & { password: string }) => void;
  onUpdateUser: (id: string, updates: Partial<UserType>) => void;
  onDeleteUser: (id: string) => void;
  currentUser: UserType;
}

const INPUT_CLASS = "w-full px-4 py-3 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 border-2 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all shadow-sm hover:shadow-md";
const ERROR_INPUT_CLASS = "border-red-500 bg-red-50 dark:bg-red-900/20";
const NORMAL_INPUT_CLASS = "border-gray-200 dark:border-gray-700";

const ROLE_STYLES: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300',
  operator: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300',
  viewer: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300',
  user: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
};

const ROLE_LABELS: Record<string, string> = {
  admin: 'Администратор',
  operator: 'Оператор',
  viewer: 'Наблюдатель',
  user: 'Пользователь'
};

const ROLE_ICONS: Record<string, React.ReactNode> = {
  admin: <Shield className="w-3 h-3" />,
  operator: <Settings className="w-3 h-3" />,
  viewer: <Eye className="w-3 h-3" />,
  user: <User className="w-3 h-3" />
};

const STATUS_STYLES = {
  active: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300',
  inactive: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
};

// LDAP API URL
const LDAP_API_URL = import.meta.env.VITE_LDAP_API_URL || 'http://localhost:3003';

interface LDAPUser {
  uid: string;
  cn: string;
  sn?: string;
  givenName?: string;
  mail?: string;
}

interface LDAPGroup {
  cn: string;
  description: string;
  members: string[];
}

const UserManagement: React.FC<UserManagementProps> = ({ 
  users, 
  onCreateUser, 
  onUpdateUser, 
  onDeleteUser,
  currentUser 
}) => {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserType | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<'all' | 'admin' | 'operator' | 'viewer' | 'user'>('all');
  
  // LDAP state
  const [ldapUsers, setLdapUsers] = useState<LDAPUser[]>([]);
  const [ldapGroups, setLdapGroups] = useState<LDAPGroup[]>([]);
  const [ldapStatus, setLdapStatus] = useState<'connected' | 'disconnected' | 'loading'>('loading');
  const [showLdapPanel, setShowLdapPanel] = useState(false);
  const [ldapLoading, setLdapLoading] = useState(false);

  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'user' as 'admin' | 'operator' | 'viewer' | 'user',
    status: 'active' as 'active' | 'inactive'
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load LDAP data
  useEffect(() => {
    checkLdapStatus();
  }, []);

  const checkLdapStatus = async () => {
    try {
      const response = await fetch(`${LDAP_API_URL}/api/ldap/health`);
      const data = await response.json();
      setLdapStatus(data.success ? 'connected' : 'disconnected');
    } catch {
      setLdapStatus('disconnected');
    }
  };

  const loadLdapUsers = async () => {
    setLdapLoading(true);
    try {
      const response = await fetch(`${LDAP_API_URL}/api/ldap/users`);
      const data = await response.json();
      if (data.success) {
        setLdapUsers(data.users);
      }
    } catch (error) {
      console.error('Failed to load LDAP users:', error);
    }
    setLdapLoading(false);
  };

  const loadLdapGroups = async () => {
    setLdapLoading(true);
    try {
      const response = await fetch(`${LDAP_API_URL}/api/ldap/groups`);
      const data = await response.json();
      if (data.success) {
        setLdapGroups(data.groups);
      }
    } catch (error) {
      console.error('Failed to load LDAP groups:', error);
    }
    setLdapLoading(false);
  };

  const refreshLdapData = async () => {
    await Promise.all([loadLdapUsers(), loadLdapGroups()]);
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.username || formData.username.length < 3) {
      newErrors.username = 'Имя пользователя должно быть не менее 3 символов';
    }

    if (!formData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Введите корректный email';
    }

    if (!isEditModalOpen) {
      if (!formData.password || formData.password.length < 6) {
        newErrors.password = 'Пароль должен быть не менее 6 символов';
      }

      if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = 'Пароли не совпадают';
      }
    }

    const existingUser = users.find((u: UserType) => 
      (u.username === formData.username || u.email === formData.email) && 
      (!selectedUser || u.id !== selectedUser.id)
    );

    if (existingUser) {
      if (existingUser.username === formData.username) {
        newErrors.username = 'Пользователь с таким именем уже существует';
      }
      if (existingUser.email === formData.email) {
        newErrors.email = 'Email уже используется';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    if (isEditModalOpen && selectedUser) {
      onUpdateUser(selectedUser.id, {
        username: formData.username,
        email: formData.email,
        role: formData.role,
        status: formData.status
      });
      setIsEditModalOpen(false);
    } else {
      onCreateUser({
        username: formData.username,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        status: formData.status,
        lastActive: 'Никогда'
      });
      setIsCreateModalOpen(false);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      username: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'user',
      status: 'active'
    });
    setErrors({});
    setSelectedUser(null);
  };

  const openEditModal = (user: UserType) => {
    setSelectedUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      password: '',
      confirmPassword: '',
      role: user.role,
      status: user.status
    });
    setIsEditModalOpen(true);
  };

  const closeModal = () => {
    setIsCreateModalOpen(false);
    setIsEditModalOpen(false);
    resetForm();
  };

  const handleDelete = (user: UserType) => {
    if (confirm(`Удалить пользователя ${user.username}?`)) {
      onDeleteUser(user.id);
    }
  };

  const filteredUsers = useMemo(() => {
    const query = searchQuery.toLowerCase();
    return users.filter((user: UserType) => {
      const matchesSearch = user.username.toLowerCase().includes(query) ||
                           user.email.toLowerCase().includes(query) ||
                           (user.fullName && user.fullName.toLowerCase().includes(query));
      const matchesRole = filterRole === 'all' || user.role === filterRole;
      return matchesSearch && matchesRole;
    });
  }, [users, searchQuery, filterRole]);

  const FormField = ({ 
    label, 
    type = 'text', 
    value, 
    onChange, 
    error, 
    placeholder 
  }: { 
    label: string; 
    type?: string; 
    value: string; 
    onChange: (val: string) => void; 
    error?: string; 
    placeholder: string;
  }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`${INPUT_CLASS} ${error ? ERROR_INPUT_CLASS : NORMAL_INPUT_CLASS}`}
        placeholder={placeholder}
      />
      {error && (
        <p className="mt-1 text-xs text-red-500 flex items-center space-x-1">
          <AlertCircle className="w-3 h-3" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Управление пользователями</h2>
          <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm">
            Всего пользователей: {users.length}
          </p>
        </div>
        
        {currentUser.role === 'admin' && (
          <motion.button
            whileHover={{ scale: 1.05, boxShadow: '0 10px 30px rgba(249, 115, 22, 0.4)' }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-orange-500 via-orange-600 to-orange-500 hover:from-orange-600 hover:via-orange-700 hover:to-orange-600 text-white px-6 py-3 rounded-xl font-semibold shadow-xl shadow-orange-500/40 transition-all animate-gradient bg-[length:200%_auto]"
          >
            <UserPlus className="w-5 h-5" />
            <span>Добавить пользователя</span>
          </motion.button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Поиск по имени или email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
          />
        </div>
        
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value as 'all' | 'admin' | 'operator' | 'viewer' | 'user')}
          className="px-4 py-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none transition-all"
        >
          <option value="all">Все роли</option>
          <option value="admin">Администраторы</option>
          <option value="operator">Операторы</option>
          <option value="viewer">Наблюдатели</option>
          <option value="user">Пользователи</option>
        </select>

        {currentUser.role === 'admin' && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              setShowLdapPanel(!showLdapPanel);
              if (!showLdapPanel) refreshLdapData();
            }}
            className={`flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all ${
              ldapStatus === 'connected' 
                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
            }`}
          >
            <Server className="w-5 h-5" />
            <span>LDAP {ldapStatus === 'connected' ? '●' : '○'}</span>
          </motion.button>
        )}
      </div>

      {/* LDAP Panel */}
      <AnimatePresence>
        {showLdapPanel && currentUser.role === 'admin' && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 rounded-2xl border-2 border-indigo-200 dark:border-indigo-800 p-6 overflow-hidden"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${ldapStatus === 'connected' ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                  LDAP Directory
                </h3>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {ldapStatus === 'connected' ? 'Подключено' : 'Отключено'}
                </span>
              </div>
              <motion.button
                whileHover={{ scale: 1.1, rotate: 180 }}
                whileTap={{ scale: 0.9 }}
                onClick={refreshLdapData}
                disabled={ldapLoading}
                className="p-2 text-indigo-600 hover:bg-indigo-100 dark:hover:bg-indigo-900/30 rounded-lg transition-colors"
              >
                <RefreshCw className={`w-5 h-5 ${ldapLoading ? 'animate-spin' : ''}`} />
              </motion.button>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* LDAP Groups */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-2 mb-3">
                  <Users className="w-5 h-5 text-indigo-500" />
                  <h4 className="font-semibold text-gray-900 dark:text-white">Группы ({ldapGroups.length})</h4>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {ldapGroups.map((group) => (
                    <div key={group.cn} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                      <div className="font-medium text-gray-900 dark:text-white">{group.cn}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{group.description}</div>
                      <div className="text-xs text-indigo-500 mt-1">{group.members.length} участников</div>
                    </div>
                  ))}
                  {ldapGroups.length === 0 && !ldapLoading && (
                    <div className="text-center text-gray-500 py-4">Нет групп</div>
                  )}
                </div>
              </div>

              {/* LDAP Users */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-gray-200 dark:border-gray-700">
                <div className="flex items-center space-x-2 mb-3">
                  <User className="w-5 h-5 text-purple-500" />
                  <h4 className="font-semibold text-gray-900 dark:text-white">Пользователи ({ldapUsers.length})</h4>
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {ldapUsers.map((user) => (
                    <div key={user.uid} className="p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg flex items-center justify-between">
                      <div>
                        <div className="font-medium text-gray-900 dark:text-white">{user.cn}</div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">{user.uid} • {user.mail}</div>
                      </div>
                      <span className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs rounded-full">
                        LDAP
                      </span>
                    </div>
                  ))}
                  {ldapUsers.length === 0 && !ldapLoading && (
                    <div className="text-center text-gray-500 py-4">Нет пользователей</div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
              <p className="text-sm text-indigo-700 dark:text-indigo-300">
                💡 LDAP пользователи могут входить используя свои учетные данные. Роль определяется автоматически по группам:
                <span className="font-semibold"> admins</span> → Администратор,
                <span className="font-semibold"> operators</span> → Оператор,
                <span className="font-semibold"> viewers</span> → Наблюдатель
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Users Table */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-gray-800 rounded-2xl border-2 border-gray-200 dark:border-gray-700 overflow-hidden shadow-xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 text-xs uppercase text-gray-600 dark:text-gray-400 font-bold">
              <tr>
                <th className="px-6 py-4 text-left">Пользователь</th>
                <th className="px-6 py-4 text-left">Email</th>
                <th className="px-6 py-4 text-left">Роль</th>
                <th className="px-6 py-4 text-left">Статус</th>
                <th className="px-6 py-4 text-left">Последняя активность</th>
                {currentUser.role === 'admin' && (
                  <th className="px-6 py-4 text-right">Действия</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {filteredUsers.map((user: UserType) => (
                <motion.tr
                  key={user.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <motion.div 
                        whileHover={{ scale: 1.1, rotate: 5 }}
                        className={`w-12 h-12 rounded-full flex items-center justify-center text-white font-bold shadow-lg ring-2 ring-white dark:ring-gray-800 ${
                          user.isLDAPUser 
                            ? 'bg-gradient-to-br from-indigo-400 via-indigo-500 to-purple-600 shadow-indigo-500/30' 
                            : 'bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600 shadow-orange-500/30'
                        }`}
                      >
                        {user.username.charAt(0).toUpperCase()}
                      </motion.div>
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white text-base">
                          {user.fullName || user.username}
                        </div>
                        <div className="flex items-center space-x-2">
                          {user.fullName && (
                            <span className="text-xs text-gray-500 dark:text-gray-400">@{user.username}</span>
                          )}
                          {user.id === currentUser.id && (
                            <span className="text-xs font-semibold text-orange-500 bg-orange-50 dark:bg-orange-900/20 px-2 py-0.5 rounded-full">(Вы)</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{user.email}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold ${ROLE_STYLES[user.role] || ROLE_STYLES.user}`}>
                        {ROLE_ICONS[user.role] || ROLE_ICONS.user}
                        <span>{ROLE_LABELS[user.role] || 'Пользователь'}</span>
                      </span>
                      {user.isLDAPUser && (
                        <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs rounded-full font-medium">
                          LDAP
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold ${STATUS_STYLES[user.status]}`}>
                      <div className={`w-2 h-2 rounded-full ${user.status === 'active' ? 'bg-green-500' : 'bg-gray-500'}`} />
                      <span>{user.status === 'active' ? 'Активен' : 'Неактивен'}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500 dark:text-gray-400 text-xs">{user.lastActive}</td>
                  {currentUser.role === 'admin' && (
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end space-x-2">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={() => openEditModal(user)}
                          className="p-2 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                          title="Редактировать"
                        >
                          <Edit className="w-4 h-4" />
                        </motion.button>
                        {user.id !== currentUser.id && (
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleDelete(user)}
                            className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Удалить"
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        )}
                      </div>
                    </td>
                  )}
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Create/Edit Modal */}
      <AnimatePresence>
        {(isCreateModalOpen || isEditModalOpen) && (
          <motion.div
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
            onClick={closeModal}
          >
            <motion.div
              variants={modalVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-md shadow-2xl border-2 border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-6 text-white">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-2xl font-bold">
                      {isEditModalOpen ? 'Редактировать пользователя' : 'Новый пользователь'}
                    </h3>
                    <p className="text-orange-100 text-sm mt-1">
                      {isEditModalOpen ? 'Обновите информацию о пользователе' : 'Создайте новую учетную запись'}
                    </p>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.1, rotate: 90 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={closeModal}
                    className="text-white/80 hover:text-white"
                  >
                    <X className="w-6 h-6" />
                  </motion.button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <FormField
                  label="Имя пользователя *"
                  value={formData.username}
                  onChange={(val) => setFormData({ ...formData, username: val })}
                  error={errors.username}
                  placeholder="john_doe"
                />

                <FormField
                  label="Email *"
                  type="email"
                  value={formData.email}
                  onChange={(val) => setFormData({ ...formData, email: val })}
                  error={errors.email}
                  placeholder="john@example.com"
                />

                {!isEditModalOpen && (
                  <>
                    <FormField
                      label="Пароль *"
                      type="password"
                      value={formData.password}
                      onChange={(val) => setFormData({ ...formData, password: val })}
                      error={errors.password}
                      placeholder="Минимум 6 символов"
                    />

                    <FormField
                      label="Подтвердите пароль *"
                      type="password"
                      value={formData.confirmPassword}
                      onChange={(val) => setFormData({ ...formData, confirmPassword: val })}
                      error={errors.confirmPassword}
                      placeholder="Повторите пароль"
                    />
                  </>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Роль
                  </label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value as 'admin' | 'operator' | 'viewer' | 'user' })}
                    className={INPUT_CLASS + ' ' + NORMAL_INPUT_CLASS}
                  >
                    <option value="viewer">Наблюдатель (только просмотр)</option>
                    <option value="operator">Оператор (управление устройствами)</option>
                    <option value="user">Пользователь</option>
                    <option value="admin">Администратор (полный доступ)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Статус
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as 'active' | 'inactive' })}
                    className={INPUT_CLASS + ' ' + NORMAL_INPUT_CLASS}
                  >
                    <option value="active">Активен</option>
                    <option value="inactive">Неактивен</option>
                  </select>
                </div>

                <div className="flex space-x-3 pt-6">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={closeModal}
                    className="flex-1 py-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold rounded-xl hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors shadow-md"
                  >
                    Отмена
                  </motion.button>
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.02, boxShadow: '0 10px 30px rgba(249, 115, 22, 0.4)' }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 py-3 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-semibold rounded-xl shadow-xl shadow-orange-500/40 transition-all"
                  >
                    {isEditModalOpen ? '✓ Сохранить' : '+ Создать'}
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserManagement;
