import React from 'react';
import { TopologyNode, TopologyLink, EquipmentStatus } from '../types';
import { Server, Router, Network, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';

interface NetworkTopologyProps {
  nodes: TopologyNode[];
  links: TopologyLink[];
  onNodeClick: (nodeId: string) => void;
}

const NetworkTopology: React.FC<NetworkTopologyProps> = ({ nodes, links, onNodeClick }) => {
  // Simple SVG visualization
  
  const getStatusColor = (status: EquipmentStatus) => {
      switch(status) {
          case EquipmentStatus.OK: return '#22c55e';
          case EquipmentStatus.WARNING: return '#eab308';
          case EquipmentStatus.CRITICAL: return '#ef4444';
          default: return '#6b7280';
      }
  };

  return (
    <div className="w-full h-[600px] bg-white dark:bg-[#0B1120] rounded-lg border border-gray-200 dark:border-gray-800 overflow-hidden relative shadow-inner flex items-center justify-center transition-colors">
       <div className="absolute top-4 left-4 z-10 bg-white/80 dark:bg-black/50 p-3 rounded backdrop-blur-sm border border-gray-200 dark:border-white/10 shadow-sm">
          <h3 className="text-gray-900 dark:text-white text-sm font-semibold mb-2">Легенда</h3>
          <div className="space-y-1 text-xs text-gray-600 dark:text-gray-300">
             <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>Норма</div>
             <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-yellow-500 mr-2"></div>Внимание</div>
             <div className="flex items-center"><div className="w-2 h-2 rounded-full bg-red-500 mr-2"></div>Критично</div>
             <div className="flex items-center"><div className="w-8 h-0.5 bg-gray-400 dark:bg-gray-600 mr-2"></div>Линк</div>
          </div>
       </div>

       <svg width="100%" height="100%" viewBox="0 0 1000 600" className="cursor-grab active:cursor-grabbing">
          <defs>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="28" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="#4b5563" />
            </marker>
          </defs>
          
          {/* Links */}
          {links.map((link, idx) => {
              const source = nodes.find(n => n.id === link.source);
              const target = nodes.find(n => n.id === link.target);
              if (!source || !target) return null;
              
              return (
                  <line 
                    key={idx}
                    x1={source.x} y1={source.y}
                    x2={target.x} y2={target.y}
                    stroke="currentColor"
                    className="text-gray-300 dark:text-gray-600"
                    strokeWidth="2"
                    strokeOpacity="0.6"
                  />
              );
          })}

          {/* Nodes */}
          {nodes.map((node) => (
             <g 
                key={node.id} 
                onClick={() => onNodeClick(node.id)}
                className="cursor-pointer hover:opacity-80 transition-opacity"
             >
                <circle 
                    cx={node.x} 
                    cy={node.y} 
                    r="30" 
                    fill="currentColor"
                    className="text-white dark:text-[#1F2937]"
                    stroke={getStatusColor(node.status)} 
                    strokeWidth="3" 
                />
                
                <foreignObject x={node.x - 12} y={node.y - 12} width="24" height="24">
                   <div className="flex items-center justify-center h-full w-full text-gray-700 dark:text-white">
                      {node.type === 'switch' && <Network className="w-5 h-5" />}
                      {node.type === 'router' && <Router className="w-5 h-5" />}
                      {node.type === 'server' && <Server className="w-5 h-5" />}
                   </div>
                </foreignObject>

                <text 
                    x={node.x} 
                    y={node.y + 45} 
                    textAnchor="middle" 
                    fill="currentColor"
                    className="text-gray-600 dark:text-gray-400"
                    fontSize="12"
                    fontWeight="500"
                >
                    {node.name}
                </text>
             </g>
          ))}
       </svg>
    </div>
  );
};

export default NetworkTopology;