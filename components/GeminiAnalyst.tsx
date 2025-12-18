import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Sparkles, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Equipment, EquipmentStatus } from '../types';

interface GeminiAnalystProps {
  equipment: Equipment[];
}

const GeminiAnalyst: React.FC<GeminiAnalystProps> = ({ equipment }) => {
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyzeNetwork = async () => {
    // NOTE: In a real production app, this key should come from a secure backend proxy
    // to avoid exposing it in the client bundle.
    // For this prototype, we assume it's available in env.
    const apiKey = process.env.API_KEY; 

    if (!apiKey) {
      setError("API Key не найден. Пожалуйста, установите REACT_APP_GEMINI_API_KEY.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const ai = new GoogleGenAI({ apiKey });
      
      // Prepare context for the model
      const criticalNodes = equipment.filter(e => e.status === EquipmentStatus.CRITICAL);
      const warningNodes = equipment.filter(e => e.status === EquipmentStatus.WARNING);
      
      const systemContext = `
        Вы - Старший Инженер по Надежности Сети (SRE). Проанализируйте следующее состояние сети из Zabbix.
        Всего узлов: ${equipment.length}
        Критические узлы: ${JSON.stringify(criticalNodes.map(n => ({ name: n.name, metrics: n.metrics })))}
        Узлы с предупреждениями: ${JSON.stringify(warningNodes.map(n => ({ name: n.name, metrics: n.metrics })))}
        
        Предоставьте краткий "Отчет о смене" на русском языке в формате Markdown.
        1. Оцените общее состояние здоровья сети.
        2. Определите вероятные первопричины для критических элементов (например, если CPU высок, предположите зависшие процессы; если Latency - перегрузку канала).
        3. Дайте рекомендации для дежурного инженера.
        Стиль: профессиональный, технический, без воды.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: systemContext,
      });

      setAnalysis(response.text);
    } catch (err) {
      console.error(err);
      setError("Не удалось сгенерировать анализ. Проверьте валидность API ключа.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-indigo-100 overflow-hidden mb-6">
      <div className="bg-gradient-to-r from-indigo-50 to-white px-6 py-4 border-b border-indigo-100 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h3 className="font-semibold text-indigo-900">AI Сетевой Аналитик</h3>
        </div>
        <button
          onClick={analyzeNetwork}
          disabled={loading}
          className="flex items-center space-x-2 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-md transition-colors disabled:opacity-50"
        >
          {loading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          <span>{loading ? 'Анализирую...' : 'Анализ Сети'}</span>
        </button>
      </div>
      
      <div className="p-6">
        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-start space-x-3 text-sm">
            <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {!analysis && !loading && !error && (
          <div className="text-center py-8 text-gray-400">
            <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>Нажмите "Анализ Сети", чтобы Gemini AI проверил телеметрию Zabbix.</p>
          </div>
        )}

        {loading && (
          <div className="space-y-3 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
          </div>
        )}

        {analysis && !loading && (
          <div className="prose prose-sm prose-indigo max-w-none text-gray-700">
             {/* Simple markdown rendering by splitting newlines - simplified for this example */}
             {analysis.split('\n').map((line, i) => {
               if (line.startsWith('#')) return <h4 key={i} className="font-bold text-lg mt-4 mb-2 text-gray-900">{line.replace(/#/g, '')}</h4>;
               if (line.startsWith('*') || line.startsWith('-')) return <li key={i} className="ml-4 list-disc">{line.replace(/[*|-]/g, '')}</li>;
               return <p key={i} className="mb-2">{line}</p>;
             })}
          </div>
        )}
      </div>
    </div>
  );
};

export default GeminiAnalyst;