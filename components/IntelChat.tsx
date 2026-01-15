
import React, { useState, useRef, useEffect } from 'react';
import { lillyAI, decodeBase64Audio, decodeAudioData } from '../services/gemini';
import { Icons } from '../constants';
import { ChatMessage } from '../types';

export const IntelChat: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg: ChatMessage = { role: 'user', text: input, id: Date.now().toString() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await lillyAI.chat(input);
      const modelMsg: ChatMessage = { role: 'model', text: response || '', id: (Date.now() + 1).toString() };
      setMessages(prev => [...prev, modelMsg]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleTTS = async (text: string) => {
    const audioData = await lillyAI.speak(text);
    if (audioData) {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const decoded = decodeBase64Audio(audioData);
      const buffer = await decodeAudioData(decoded, ctx, 24000, 1);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start();
    }
  };

  return (
    <div className="bg-stone-900 border border-stone-800 rounded-2xl flex flex-col h-[600px] shadow-2xl overflow-hidden">
      <div className="p-4 border-b border-stone-800 bg-stone-900/80 flex items-center justify-between">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <span className="w-2 h-2 bg-sky-500 rounded-full" />
          Intel Core (Gemini 3 Pro)
        </h2>
        <span className="text-[10px] text-stone-500 font-mono uppercase">Deep Reasoning Active</span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 && (
          <div className="text-center mt-20 text-stone-500">
            <p className="italic">Lilly's high-intelligence core is ready.</p>
            <p className="text-xs mt-2">Ask about rootkit detection, firmware recovery, or secure OS deployment.</p>
          </div>
        )}
        {messages.map(m => (
          <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] p-4 rounded-2xl relative group ${
              m.role === 'user' ? 'bg-sky-600 text-white' : 'bg-stone-800 text-stone-200 border border-stone-700'
            }`}>
              <p className="text-sm leading-relaxed">{m.text}</p>
              {m.role === 'model' && (
                <button 
                  onClick={() => handleTTS(m.text)}
                  className="absolute -right-8 top-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 text-stone-500 hover:text-sky-400"
                  title="Listen to Lilly"
                >
                  <Icons.Mic />
                </button>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-stone-800 p-4 rounded-2xl border border-stone-700 animate-pulse text-stone-400 text-xs">
              Lilly is analyzing...
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-stone-950 border-t border-stone-800 flex gap-2">
        <input 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Enter a complex query..."
          className="flex-1 bg-stone-900 border border-stone-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-sky-500 text-stone-200"
        />
        <button 
          onClick={handleSend}
          disabled={loading}
          className="bg-sky-600 hover:bg-sky-500 text-white p-3 rounded-xl transition-colors disabled:opacity-50"
        >
          <Icons.Terminal />
        </button>
      </div>
    </div>
  );
};
