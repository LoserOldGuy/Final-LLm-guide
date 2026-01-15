
import React, { useState } from 'react';

interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
}

export const RecoveryRoadmap: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: 'BIOS Integrity Check', description: 'Use CH341A to hash current firmware.', completed: false },
    { id: 2, title: 'Persistent USB Creation', description: 'Build encrypted Kali Live environment.', completed: false },
    { id: 3, title: 'Network Baseline', description: 'Monitor 40+ devices for unauthorized C2 traffic.', completed: false },
    { id: 4, title: 'Qubes OS Deployment', description: 'Install Xen-based isolation layer.', completed: false },
    { id: 5, title: 'Data Sanitization', description: 'Move 10TB dataset to clean storage.', completed: false },
  ]);

  const toggleTask = (id: number) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  return (
    <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl">
      <h2 className="text-lg font-bold text-stone-100 mb-6 flex items-center gap-2">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-sky-500"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>
        Recovery Sprint: 50-Hour Plan
      </h2>
      <div className="space-y-4">
        {tasks.map(task => (
          <div 
            key={task.id} 
            onClick={() => toggleTask(task.id)}
            className={`p-4 rounded-xl border transition-all cursor-pointer flex items-center gap-4 ${
              task.completed ? 'bg-green-950/20 border-green-800/50' : 'bg-stone-800/30 border-stone-700 hover:border-stone-500'
            }`}
          >
            <div className={`w-6 h-6 rounded border-2 flex items-center justify-center shrink-0 ${
              task.completed ? 'bg-green-500 border-green-500' : 'border-stone-600'
            }`}>
              {task.completed && <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>}
            </div>
            <div>
              <h3 className={`text-sm font-bold ${task.completed ? 'text-green-500 line-through' : 'text-stone-100'}`}>{task.title}</h3>
              <p className="text-[11px] text-stone-500">{task.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
