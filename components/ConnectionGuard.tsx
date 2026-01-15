
import React from 'react';

interface ConnectionGuardProps {
  status: 'IDLE' | 'CONNECTING' | 'LISTENING' | 'SPEAKING' | 'VISION' | 'ERROR';
}

export const ConnectionGuard: React.FC<ConnectionGuardProps> = ({ status }) => {
  const getStatusConfig = () => {
    switch (status) {
      case 'LISTENING': return { color: 'bg-green-500', label: 'Lilly is Listening', pulse: true };
      case 'SPEAKING': return { color: 'bg-sky-500', label: 'Lilly is Speaking', pulse: true };
      case 'VISION': return { color: 'bg-purple-500', label: 'Vision Active', pulse: true };
      case 'CONNECTING': return { color: 'bg-amber-500', label: 'Synchronizing...', pulse: true };
      case 'ERROR': return { color: 'bg-red-500', label: 'Connection Interrupted', pulse: false };
      default: return { color: 'bg-stone-600', label: 'System Standby', pulse: false };
    }
  };

  const config = getStatusConfig();

  return (
    <div className="bg-stone-900/80 border border-stone-800 rounded-full px-4 py-2 flex items-center gap-3 shadow-lg backdrop-blur-md">
      <div className={`w-3 h-3 rounded-full ${config.color} ${config.pulse ? 'animate-pulse' : ''}`} />
      <span className="text-[11px] font-bold uppercase tracking-widest text-stone-300">
        {config.label}
      </span>
    </div>
  );
};
