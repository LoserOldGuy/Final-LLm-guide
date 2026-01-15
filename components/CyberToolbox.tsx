
import React, { useState } from 'react';
import { Icons } from '../constants';
import { CyberTool } from '../types';

const TOOLS: CyberTool[] = [
  {
    id: 'ch341a',
    name: 'Flashrom (CH341A)',
    category: 'Firmware',
    description: 'Direct SPI flashing for BIOS/Firmware recovery.',
    commandSnippet: 'flashrom -p ch341a_spi -r backup.bin',
    utility: 'Crucial for overwriting rootkits on protected chips.'
  },
  {
    id: 'nmap',
    name: 'Nmap Stealth Scan',
    category: 'Network',
    description: 'Scanning your 40+ devices to find active ports.',
    commandSnippet: 'nmap -sS -p- -T4 192.168.1.0/24',
    utility: 'Identifies which devices are actively communicating.'
  },
  {
    id: 'qubes',
    name: 'Qubes OS Hardening',
    category: 'OS',
    description: 'Isolation via Xen Hypervisor.',
    commandSnippet: 'qvm-create --label red untrusted-vm',
    utility: 'Creates separate VM boxes for clean vs infected work.'
  },
  {
    id: 'wireshark',
    name: 'TShark Capture',
    category: 'Network',
    description: 'Command line packet analysis.',
    commandSnippet: 'tshark -i eth0 -f "tcp port 80"',
    utility: 'Monitors real-time traffic for C2 callouts.'
  }
];

export const CyberToolbox: React.FC = () => {
  const [filter, setFilter] = useState<string>('All');

  const filtered = filter === 'All' ? TOOLS : TOOLS.filter(t => t.category === filter);

  return (
    <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Icons.Shield />
          <h2 className="font-bold text-lg text-stone-100">Recovery Arsenal</h2>
        </div>
        <select 
          onChange={(e) => setFilter(e.target.value)}
          className="bg-stone-800 text-stone-300 text-xs px-3 py-1 rounded border border-stone-700 outline-none"
        >
          <option>All</option>
          <option>Firmware</option>
          <option>Network</option>
          <option>OS</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map(tool => (
          <div key={tool.id} className="p-4 rounded-xl bg-stone-800/50 border border-stone-700 hover:border-sky-500/50 transition-all group">
            <h3 className="font-bold text-sky-400 mb-1">{tool.name}</h3>
            <p className="text-xs text-stone-400 mb-3">{tool.description}</p>
            <div className="bg-black/40 p-2 rounded font-mono text-[10px] text-green-500 mb-2 overflow-x-auto">
              {tool.commandSnippet}
            </div>
            <p className="text-[10px] text-stone-500 italic">Utility: {tool.utility}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
