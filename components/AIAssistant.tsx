import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MessageCircle, X, Send, Bot, User, Sparkles, RefreshCw, 
  Server, Network, AlertTriangle, HelpCircle, Zap, Shield,
  ChevronDown, Minimize2, Maximize2
} from 'lucide-react';
import { Equipment, Alert } from '../types';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface AIAssistantProps {
  equipment: Equipment[];
  alerts: Alert[];
  userName?: string;
}

// Предустановленные вопросы для быстрого доступа
const QUICK_QUESTIONS = [
  { icon: Server, text: 'Какие серверы сейчас перегружены?', category: 'monitoring' },
  { icon: AlertTriangle, text: 'Покажи критические ошибки', category: 'alerts' },
  { icon: Network, text: 'Статус сетевого оборудования', category: 'network' },
  { icon: Shield, text: 'Рекомендации по безопасности', category: 'security' },
  { icon: Zap, text: 'Как оптимизировать производительность?', category: 'performance' },
  { icon: HelpCircle, text: 'Как добавить новое устройство?', category: 'help' },
];

// База знаний для ответов
const KNOWLEDGE_BASE: Record<string, (equipment: Equipment[], alerts: Alert[]) => string> = {
  'серверы перегружены': (equipment) => {
    const overloaded = equipment.filter(e => e.type === 'server' && (e.metrics.cpu > 80 || e.metrics.memory > 80));
    if (overloaded.length === 0) return '✅ Все серверы работают в нормальном режиме. Нет перегруженных серверов.';
    return `⚠️ Обнаружено ${overloaded.length} перегруженных серверов:\n\n${overloaded.map(s => 
      `• **${s.name}** - CPU: ${s.metrics.cpu}%, RAM: ${s.metrics.memory}%`
    ).join('\n')}\n\n**Рекомендации:**\n- Проверьте запущенные процессы\n- Рассмотрите балансировку нагрузки`;
  },
  'критические ошибки': (_, alerts) => {
    const critical = alerts.filter(a => a.severity === 'critical' && a.status === 'open');
    if (critical.length === 0) return '✅ Критических ошибок не обнаружено. Система работает стабильно.';
    return `🚨 Обнаружено ${critical.length} критических ошибок:\n\n${critical.map(a => 
      `• **${a.device}**: ${a.message}\n  Время: ${a.timestamp}`
    ).join('\n\n')}\n\n**Действия:**\n- Проверьте указанные устройства\n- Создайте тикет в поддержку`;
  },
  'статус сетевого': (equipment) => {
    const switches = equipment.filter(e => e.type === 'switch');
    const routers = equipment.filter(e => e.type === 'router');
    const online = equipment.filter(e => e.status === 'ok' || e.status === 'warning').length;
    const offline = equipment.filter(e => e.status === 'offline' || e.status === 'critical').length;
    return `📊 **Статус сетевого оборудования:**\n\n• Коммутаторы: ${switches.length} шт.\n• Маршрутизаторы: ${routers.length} шт.\n• Онлайн: ${online} устройств\n• Офлайн/Критично: ${offline} устройств\n\n**Средняя задержка:** ${Math.round(equipment.reduce((a, e) => a + e.metrics.latency, 0) / equipment.length)}ms`;
  },
  'безопасности': () => `🔒 **Рекомендации по безопасности:**\n\n1. **Обновления:** Проверьте актуальность прошивок на всех устройствах\n2. **Пароли:** Используйте сложные пароли и регулярно меняйте их\n3. **Мониторинг:** Настройте алерты на подозрительную активность\n4. **Бэкапы:** Регулярно создавайте резервные копии конфигураций\n5. **Доступ:** Ограничьте доступ по IP для критичных устройств`,
  'оптимизировать производительность': (equipment) => {
    const highCpu = equipment.filter(e => e.metrics.cpu > 70).length;
    const highMem = equipment.filter(e => e.metrics.memory > 70).length;
    return `⚡ **Рекомендации по оптимизации:**\n\n**Текущее состояние:**\n• Устройств с высокой CPU: ${highCpu}\n• Устройств с высокой RAM: ${highMem}\n\n**Рекомендации:**\n1. Распределите нагрузку между серверами\n2. Очистите кэш и временные файлы\n3. Оптимизируйте запросы к базе данных\n4. Настройте автомасштабирование\n5. Проверьте сетевые bottleneck`;
  },
  'добавить новое устройство': () => `📝 **Как добавить новое устройство:**\n\n1. Перейдите в раздел нужного типа устройств (Коммутаторы, Серверы и т.д.)\n2. Нажмите кнопку **"Добавить устройство"** (оранжевая кнопка справа)\n3. Заполните обязательные поля:\n   - Имя устройства\n   - IP адрес\n   - Инвентарный номер\n   - Местоположение\n4. На втором шаге добавьте теги для Zabbix\n5. Нажмите **"Добавить устройство"**\n\n✅ Устройство автоматически появится в Zabbix для мониторинга`,
  'помощь': () => `🤖 **Я могу помочь с:**\n\n• Мониторинг состояния оборудования\n• Анализ ошибок и алертов\n• Рекомендации по оптимизации\n• Инструкции по работе с системой\n• Отчеты о состоянии сети\n• Поиск проблемных устройств\n\n**Примеры вопросов:**\n- "Какие серверы перегружены?"\n- "Покажи критические ошибки"\n- "Как добавить новое устройство?"`,
};

const AIAssistant: React.FC<AIAssistantProps> = ({ equipment, alerts, userName = 'Пользователь' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      role: 'assistant',
      content: `Здравствуйте! 👋 Я AI-ассистент системы мониторинга РЖД-Медицина.\n\nЯ могу помочь вам с:\n• Анализом состояния оборудования\n• Поиском и устранением проблем\n• Инструкциями по работе с системой\n\nЗадайте вопрос или выберите из быстрых вопросов ниже.`,
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateResponse = (question: string): string => {
    const q = question.toLowerCase();
    
    // Поиск по базе знаний
    for (const [key, handler] of Object.entries(KNOWLEDGE_BASE)) {
      if (q.includes(key)) {
        return handler(equipment, alerts);
      }
    }

    // Общие ответы
    if (q.includes('привет') || q.includes('здравствуй')) {
      return `Здравствуйте, ${userName}! 👋 Чем могу помочь?`;
    }
    if (q.includes('спасибо')) {
      return 'Рад помочь! Если возникнут вопросы - обращайтесь. 😊';
    }
    if (q.includes('сколько устройств') || q.includes('всего устройств')) {
      return `📊 В системе зарегистрировано **${equipment.length}** устройств.\n\nПо типам:\n• Коммутаторы: ${equipment.filter(e => e.type === 'switch').length}\n• Маршрутизаторы: ${equipment.filter(e => e.type === 'router').length}\n• Серверы: ${equipment.filter(e => e.type === 'server').length}\n• Принтеры: ${equipment.filter(e => e.type === 'printer').length}\n• Компьютеры: ${equipment.filter(e => e.type === 'computer').length}`;
    }
    if (q.includes('ошибк') || q.includes('алерт') || q.includes('проблем')) {
      const openAlerts = alerts.filter(a => a.status === 'open');
      return `📋 **Текущие алерты:** ${openAlerts.length}\n\n• Критических: ${alerts.filter(a => a.severity === 'critical').length}\n• Предупреждений: ${alerts.filter(a => a.severity === 'warning').length}\n• Информационных: ${alerts.filter(a => a.severity === 'info').length}`;
    }

    // Дефолтный ответ
    return `Я понял ваш вопрос: "${question}"\n\nК сожалению, я пока не могу дать точный ответ на этот вопрос. Попробуйте:\n\n• Переформулировать вопрос\n• Использовать быстрые вопросы ниже\n• Обратиться в техподдержку\n\nНапишите "помощь" для списка возможностей.`;
  };

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsTyping(true);

    // Имитация задержки ответа
    setTimeout(() => {
      const response = generateResponse(input);
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMessage]);
      setIsTyping(false);
    }, 800);
  };

  const handleQuickQuestion = (question: string) => {
    setInput(question);
    setTimeout(() => handleSend(), 100);
  };

  return (
    <>
      {/* Floating Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-6 right-6 w-14 h-14 bg-gradient-to-r from-[#E53935] to-[#C62828] rounded-full shadow-lg flex items-center justify-center text-white z-50 hover:shadow-xl transition-shadow"
          >
            <MessageCircle className="w-6 h-6" />
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.8 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.8 }}
            className={`fixed bottom-6 right-6 bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden border border-gray-200 ${
              isMinimized ? 'w-80 h-16' : 'w-96 h-[600px]'
            }`}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#E53935] to-[#C62828] p-4 text-white flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                  <Bot className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold">AI Ассистент</h3>
                  <p className="text-xs text-white/80">РЖД-Медицина</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <button onClick={() => setIsMinimized(!isMinimized)} className="p-1 hover:bg-white/20 rounded">
                  {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
                </button>
                <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-white/20 rounded">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                  {messages.map((msg) => (
                    <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        msg.role === 'user' 
                          ? 'bg-[#E53935] text-white rounded-br-md' 
                          : 'bg-white text-gray-800 shadow-sm border border-gray-100 rounded-bl-md'
                      }`}>
                        <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
                        <div className={`text-xs mt-1 ${msg.role === 'user' ? 'text-white/70' : 'text-gray-400'}`}>
                          {msg.timestamp.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  ))}
                  {isTyping && (
                    <div className="flex justify-start">
                      <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-gray-100">
                        <div className="flex space-x-1">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Quick Questions */}
                <div className="px-4 py-2 bg-white border-t border-gray-100">
                  <p className="text-xs text-gray-500 mb-2">Быстрые вопросы:</p>
                  <div className="flex flex-wrap gap-2">
                    {QUICK_QUESTIONS.slice(0, 3).map((q, i) => (
                      <button
                        key={i}
                        onClick={() => handleQuickQuestion(q.text)}
                        className="text-xs px-3 py-1.5 bg-gray-100 hover:bg-[#E53935] hover:text-white rounded-full transition-colors flex items-center space-x-1"
                      >
                        <q.icon className="w-3 h-3" />
                        <span>{q.text.slice(0, 20)}...</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Input */}
                <div className="p-4 bg-white border-t border-gray-200">
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                      placeholder="Введите вопрос..."
                      className="flex-1 px-4 py-2 bg-gray-100 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#E53935]/50"
                    />
                    <button
                      onClick={handleSend}
                      disabled={!input.trim()}
                      className="w-10 h-10 bg-[#E53935] hover:bg-[#C62828] disabled:bg-gray-300 rounded-full flex items-center justify-center text-white transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIAssistant;