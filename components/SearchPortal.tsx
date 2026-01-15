
import React, { useState } from 'react';
import { lillyAI } from '../services/gemini';
import { Icons } from '../constants';

export const SearchPortal: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ text: string, sources: any[] } | null>(null);

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    try {
      const data = await lillyAI.searchWithGrounding(query);
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-sky-900/30 rounded-lg text-sky-400">
           <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
        </div>
        <h2 className="font-bold text-lg text-stone-100">Web Intel Search (Grounded)</h2>
      </div>

      <div className="flex gap-2">
        <input 
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="e.g., Latest CH341A driver security warnings..."
          className="flex-1 bg-stone-950 border border-stone-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-sky-500 text-stone-200"
        />
        <button 
          onClick={handleSearch}
          disabled={loading}
          className="bg-sky-600 hover:bg-sky-500 text-white px-6 py-3 rounded-xl transition-all font-bold disabled:opacity-50"
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {result && (
        <div className="space-y-6 animate-in fade-in duration-500">
          <div className="bg-stone-950/50 rounded-xl p-5 border border-stone-800">
            <h3 className="text-[10px] text-stone-500 uppercase font-bold mb-3 tracking-widest">Lilly's Findings</h3>
            <p className="text-sm text-stone-300 leading-relaxed whitespace-pre-wrap">{result.text}</p>
          </div>

          <div className="space-y-3">
            <h3 className="text-[10px] text-sky-500 uppercase font-bold tracking-widest">Verified Sources</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {result.sources.length > 0 ? result.sources.map((chunk, idx) => (
                chunk.web && (
                  <a 
                    key={idx} 
                    href={chunk.web.uri} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="p-3 bg-stone-800/40 border border-stone-700 rounded-lg hover:border-sky-500 hover:bg-stone-800 transition-all group"
                  >
                    <p className="text-xs font-bold text-stone-200 group-hover:text-sky-400 truncate">{chunk.web.title}</p>
                    <p className="text-[10px] text-stone-500 truncate">{chunk.web.uri}</p>
                  </a>
                )
              )) : (
                <p className="text-xs text-stone-600 italic">No direct sources provided by model.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
