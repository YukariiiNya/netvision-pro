import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Maximize2, Minimize2 } from 'lucide-react';

interface ExpandableChartProps {
  title: string;
  children: React.ReactNode;
  expandedContent?: React.ReactNode;
  className?: string;
}

const ExpandableChart: React.FC<ExpandableChartProps> = ({ 
  title, 
  children, 
  expandedContent,
  className = '' 
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <>
      {/* Normal Card */}
      <motion.div 
        className={`bg-white dark:bg-[#111827] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 shadow-sm relative cursor-pointer group ${className}`}
        whileHover={{ scale: 1.01 }}
        onClick={() => setIsExpanded(true)}
      >
        {/* Expand Button */}
        <button 
          className="absolute top-4 right-4 p-2 rounded-lg bg-gray-100 dark:bg-gray-800 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-200 dark:hover:bg-gray-700 z-10"
          onClick={(e) => { e.stopPropagation(); setIsExpanded(true); }}
        >
          <Maximize2 className="w-4 h-4 text-gray-600 dark:text-gray-400" />
        </button>
        
        {children}
      </motion.div>

      {/* Expanded Modal */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setIsExpanded(false)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', damping: 25 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#111827] rounded-2xl w-full max-w-6xl max-h-[90vh] overflow-auto shadow-2xl"
            >
              {/* Header */}
              <div className="sticky top-0 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-700 p-4 flex items-center justify-between z-10">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white">{title}</h2>
                <button 
                  onClick={() => setIsExpanded(false)}
                  className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  <X className="w-6 h-6 text-gray-600 dark:text-gray-400" />
                </button>
              </div>
              
              {/* Content */}
              <div className="p-6">
                {expandedContent || children}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ExpandableChart;