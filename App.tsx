
import React, { useState } from 'react';
import { AppView } from './types';
import { Icons } from './constants';
import { VoiceInterface } from './components/VoiceInterface';
import { CyberToolbox } from './components/CyberToolbox';
import { SetupGuide } from './components/SetupGuide';
import { IntelChat } from './components/IntelChat';
import { VisionScanner } from './components/VisionScanner';
import { SearchPortal } from './components/SearchPortal';
import { ConnectionGuard } from './components/ConnectionGuard';
import { RecoveryRoadmap } from './components/RecoveryRoadmap';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<AppView>(AppView.DASHBOARD);
  const [connectionStatus, setConnectionStatus] = useState<'IDLE' | 'CONNECTING' | 'LISTENING' | 'SPEAKING' | 'VISION' | 'ERROR'>('IDLE');

  const renderContent = () => {
    switch (activeView) {
      case AppView.DASHBOARD:
        return (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-6">
               <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10 text-sky-500">
                  <Icons.Shield />
                </div>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="text-2xl font-bold text-stone-100 mb-2 tracking-tight">Project Lilly: Commander</h2>
                    <p className="text-stone-400 text-sm leading-relaxed max-w-md">
                      Steady breath. Use 'Share Screen' to let me watch your browser or terminal as we work through the recovery.
                    </p>
                  </div>
                  <ConnectionGuard status={connectionStatus} />
                </div>
                <div className="flex gap-4 mt-8">
                   <div className="flex-1 bg-stone-800/50 p-4 rounded-xl border border-stone-700">
                    <p className="text-[10px] text-stone-500 uppercase font-bold mb-1 tracking-widest">Active Phase</p>
                    <p className="text-lg font-mono text-amber-500">I. Hardware/Vision</p>
                   </div>
                   <div className="flex-1 bg-stone-800/50 p-4 rounded-xl border border-stone-700">
                    <p className="text-[10px] text-stone-500 uppercase font-bold mb-1 tracking-widest">Vision Status</p>
                    <p className={`text-lg font-mono ${connectionStatus === 'VISION' ? 'text-purple-400' : 'text-stone-600'}`}>
                      {connectionStatus === 'VISION' ? 'STREAMING' : 'OFFLINE'}
                    </p>
                   </div>
                </div>
              </div>
              <VoiceInterface onStatusChange={setConnectionStatus} />
            </div>
            <div className="space-y-6">
              <RecoveryRoadmap />
              <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl">
                <h3 className="font-bold text-stone-100 mb-4 flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                  Live Recovery Feed
                </h3>
                <div className="font-mono text-[11px] text-stone-500 space-y-2 max-h-48 overflow-y-auto">
                  <p className="text-stone-600">[SYSTEM] Initialization of Sprint Protocol complete.</p>
                  <p className="text-sky-500/80">[LILLY] "I am ready. Use the blue 'Share Screen' button to bring me into your session."</p>
                </div>
              </div>
            </div>
          </div>
        );
      case AppView.INTEL_CHAT: return <IntelChat />;
      case AppView.VISION_SCAN: return <VisionScanner />;
      case AppView.SEARCH_PORTAL: return <SearchPortal />;
      case AppView.CYBER_TOOLS: return <CyberToolbox />;
      case AppView.SETUP_GUIDE: return <SetupGuide />;
      default: return <div className="text-white">Section under encryption...</div>;
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-200 flex flex-col md:flex-row">
      <nav className="w-full md:w-64 bg-stone-900/50 border-b md:border-b-0 md:border-r border-stone-800 p-6 flex flex-col gap-8 h-fit md:h-screen sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-sky-600 flex items-center justify-center font-bold text-white shadow-lg shadow-sky-900/20 text-xl">L</div>
          <div>
            <h1 className="font-bold text-stone-100 tracking-tight text-lg">Lilly OS</h1>
            <p className="text-[10px] text-stone-500 font-mono">VER. 2.5.VISION</p>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          {[
            { id: AppView.DASHBOARD, label: 'Command Hub', icon: <Icons.Terminal /> },
            { id: AppView.INTEL_CHAT, label: 'Lilly Brain', icon: <Icons.Mic /> },
            { id: AppView.SEARCH_PORTAL, label: 'Web Intel', icon: <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg> },
            { id: AppView.CYBER_TOOLS, label: 'Tools', icon: <Icons.Shield /> },
          ].map(item => (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                activeView === item.id 
                  ? 'bg-sky-600 text-white shadow-lg shadow-sky-900/20' 
                  : 'text-stone-500 hover:bg-stone-800 hover:text-stone-200'
              }`}
            >
              {item.icon}
              <span className="font-semibold text-sm">{item.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-auto p-4 bg-stone-800/50 rounded-xl border border-stone-700">
          <p className="text-[10px] text-stone-400 font-bold mb-2 uppercase tracking-widest">Guide</p>
          <p className="text-[11px] text-stone-500 leading-tight italic">
            "Click 'Share Screen' to let me see what you see."
          </p>
        </div>
      </nav>

      <main className="flex-1 p-4 md:p-8 lg:p-10 overflow-y-auto bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-sky-900/5 via-stone-950 to-stone-950">
        <div className="max-w-6xl mx-auto">
          {renderContent()}
        </div>
      </main>
    </div>
  );
};

export default App;
