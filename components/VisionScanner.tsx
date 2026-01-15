
import React, { useState } from 'react';
import { lillyAI } from '../services/gemini';
import { Icons } from '../constants';

export const VisionScanner: React.FC = () => {
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const runAnalysis = async () => {
    if (!image) return;
    setLoading(true);
    try {
      const base64Data = image.split(',')[1];
      const result = await lillyAI.analyzeImage(
        "Analyze this technical image. If it is hardware, identify components. If it is a screenshot, explain the technical errors and suggest recovery steps.",
        base64Data,
        "image/jpeg"
      );
      setAnalysis(result || "No analysis generated.");
    } catch (err) {
      console.error(err);
      setAnalysis("Error scanning image.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl space-y-6">
      <div className="flex items-center gap-3">
        <Icons.Shield />
        <h2 className="font-bold text-lg text-stone-100">Vision Scanner</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-4">
          <div className="aspect-video bg-black/40 rounded-xl border-2 border-dashed border-stone-700 flex flex-col items-center justify-center overflow-hidden relative group">
            {image ? (
              <>
                <img src={image} className="w-full h-full object-contain" alt="Hardware scan" />
                <button 
                  onClick={() => setImage(null)}
                  className="absolute top-2 right-2 bg-red-600 text-white p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  X
                </button>
              </>
            ) : (
              <div className="text-center p-8">
                <p className="text-stone-500 text-sm mb-4">Upload photo of hardware or screenshot</p>
                <label className="bg-stone-800 hover:bg-stone-700 text-stone-200 px-4 py-2 rounded-lg cursor-pointer transition-colors text-xs font-bold">
                  Select File
                  <input type="file" className="hidden" onChange={handleFileUpload} accept="image/*" />
                </label>
              </div>
            )}
          </div>
          <button 
            disabled={!image || loading}
            onClick={runAnalysis}
            className="w-full bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all shadow-lg"
          >
            {loading ? 'Analyzing Hardware Core...' : 'Analyze with Lilly Pro'}
          </button>
        </div>

        <div className="bg-black/20 rounded-xl p-4 border border-stone-800 min-h-[200px] overflow-y-auto">
          <h3 className="text-[10px] text-stone-500 uppercase font-bold mb-3 tracking-widest">Analysis Report</h3>
          {analysis ? (
            <div className="text-sm text-stone-300 leading-relaxed whitespace-pre-wrap">
              {analysis}
            </div>
          ) : (
            <p className="text-stone-600 italic text-xs">Waiting for data input...</p>
          )}
        </div>
      </div>
    </div>
  );
};
