
import React from 'react';
import { Icons } from '../constants';

export const SetupGuide: React.FC = () => {
  return (
    <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <Icons.HardDrive />
        <h2 className="font-bold text-lg text-stone-100">Lilly Portable Deployment</h2>
      </div>

      <div className="space-y-6">
        <div className="relative pl-8 border-l border-stone-700">
          <div className="absolute -left-2 top-0 w-4 h-4 rounded-full bg-sky-600 border-2 border-stone-900 flex items-center justify-center text-[10px] font-bold">1</div>
          <h3 className="text-sm font-bold text-stone-100 mb-1">Temporary USB Environment</h3>
          <p className="text-xs text-stone-400">
            Use Ventoy on your 512GB USB. Load it with:
            <ul className="list-disc ml-4 mt-1 space-y-1">
              <li>Kali Linux Live (Persistence enabled)</li>
              <li>Ollama (Local LLM binary)</li>
              <li>Firmware dumps (BIOS backups)</li>
            </ul>
          </p>
        </div>

        <div className="relative pl-8 border-l border-stone-700">
          <div className="absolute -left-2 top-0 w-4 h-4 rounded-full bg-stone-700 border-2 border-stone-900 flex items-center justify-center text-[10px] font-bold">2</div>
          <h3 className="text-sm font-bold text-stone-100 mb-1">NVMe External Transition</h3>
          <p className="text-xs text-stone-400">
            Once you have a clean machine:
            Install Qubes OS on the 2TB NVMe. This ensures <strong>Isolation</strong>. 
            Lilly will run in a dedicated 'AI-Cube' with its own resources.
          </p>
        </div>

        <div className="relative pl-8 border-l border-stone-700">
          <div className="absolute -left-2 top-0 w-4 h-4 rounded-full bg-stone-700 border-2 border-stone-900 flex items-center justify-center text-[10px] font-bold">3</div>
          <h3 className="text-sm font-bold text-stone-100 mb-1">Knowledge Sync (RAG)</h3>
          <p className="text-xs text-stone-400">
            Sync your 10TB dataset to the NVMe. Lilly uses a vector database (like ChromaDB or Pinecone) 
            to reference your specific malware notes and device manuals in real-time.
          </p>
        </div>
      </div>

      <div className="mt-8 p-4 bg-sky-900/20 border border-sky-800 rounded-xl">
        <h4 className="text-xs font-bold text-sky-400 mb-1 uppercase tracking-wider">Critical Instruction</h4>
        <p className="text-[11px] text-sky-200">
          Do not connect the infected 40+ devices to this laptop until you have verified the firmware integrity of the Lenovo L14 BIOS. Use the CH341A to read and compare the hash.
        </p>
      </div>
    </div>
  );
};
