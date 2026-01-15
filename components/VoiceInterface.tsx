
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { lillyAI, decodeBase64Audio, decodeAudioData, encodeAudio } from '../services/gemini';
import { Icons } from '../constants';

function resample(data: Float32Array, fromRate: number, toRate: number): Float32Array {
  if (fromRate === toRate) return data;
  const ratio = fromRate / toRate;
  const newLength = Math.round(data.length / ratio);
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    result[i] = data[Math.min(data.length - 1, Math.round(i * ratio))];
  }
  return result;
}

interface VoiceInterfaceProps {
  onStatusChange: (status: 'IDLE' | 'CONNECTING' | 'LISTENING' | 'SPEAKING' | 'VISION' | 'ERROR') => void;
}

export const VoiceInterface: React.FC<VoiceInterfaceProps> = ({ onStatusChange }) => {
  const [isActive, setIsActive] = useState(false);
  const [isVisionActive, setIsVisionActive] = useState(false);
  const [transcription, setTranscription] = useState<string[]>([]);
  const [commands, setCommands] = useState<string[]>([]);
  
  const audioContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef(0);
  const sessionRef = useRef<any>(null);
  const isSessionOpenRef = useRef(false);
  
  // Vision Refs
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visionIntervalRef = useRef<number | null>(null);

  const updateStatus = (s: any) => {
    onStatusChange(s);
  };

  const startSession = async (useVision = false) => {
    updateStatus('CONNECTING');
    setIsActive(true); // Optimistically set to show connecting state
    
    // CRITICAL: AudioContext must be created/resumed within the click handler context
    const inputCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const outputCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    
    // Force Wake Up
    await inputCtx.resume();
    await outputCtx.resume();
    audioContextRef.current = outputCtx;

    try {
      // 1. Gather Permissions immediately to satisfy browser security
      const audioStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      let screenStream: MediaStream | null = null;
      if (useVision) {
        try {
          screenStream = await navigator.mediaDevices.getDisplayMedia({ 
            video: { frameRate: 5 }, 
            audio: false 
          });
          if (videoRef.current) {
            videoRef.current.srcObject = screenStream;
            videoRef.current.play();
          }
          setIsVisionActive(true);
        } catch (visionErr) {
          console.warn("Screen share cancelled, falling back to audio only.", visionErr);
          useVision = false; // Fallback
        }
      }

      // 2. Connect to Lilly
      const sessionPromise = lillyAI.startVoiceSession({
        onopen: () => {
          isSessionOpenRef.current = true;
          updateStatus(useVision ? 'VISION' : 'LISTENING');
          
          // Audio Streaming Logic
          const source = inputCtx.createMediaStreamSource(audioStream);
          const processor = inputCtx.createScriptProcessor(4096, 1, 1);
          
          processor.onaudioprocess = (e) => {
            if (!isSessionOpenRef.current) return; // Prevent sending to closed session
            
            const inputData = e.inputBuffer.getChannelData(0);
            const resampledData = resample(inputData, inputCtx.sampleRate, 16000);
            const base64Data = encodeAudio(resampledData);
            
            sessionPromise.then(session => {
              if (isSessionOpenRef.current) {
                session.sendRealtimeInput({ media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' } });
              }
            }).catch(() => {});
          };
          
          source.connect(processor);
          processor.connect(inputCtx.destination);

          // Vision Streaming Logic (1 frame per second)
          if (useVision && canvasRef.current && videoRef.current) {
            const canvas = canvasRef.current;
            const video = videoRef.current;
            const ctx = canvas.getContext('2d');
            
            visionIntervalRef.current = window.setInterval(() => {
              if (isSessionOpenRef.current && video.readyState >= 2 && ctx) {
                canvas.width = video.videoWidth / 2;
                canvas.height = video.videoHeight / 2;
                ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                
                const base64Image = canvas.toDataURL('image/jpeg', 0.6).split(',')[1];
                sessionPromise.then(session => {
                  if (isSessionOpenRef.current) {
                    session.sendRealtimeInput({
                      media: { data: base64Image, mimeType: 'image/jpeg' }
                    });
                  }
                }).catch(() => {});
              }
            }, 1000);
          }
        },
        onmessage: async (message) => {
          // Handle Input Transcription (User speaking)
          if (message.serverContent?.inputTranscription) {
             const text = message.serverContent.inputTranscription.text;
             setTranscription(prev => [...prev.slice(-10), `[Captured] User: ${text}`]);
          }

          // Handle Output Audio (Lilly speaking)
          const audioBase64 = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
          if (audioBase64) {
            updateStatus('SPEAKING');
            const audioData = decodeBase64Audio(audioBase64);
            const buffer = await decodeAudioData(audioData, outputCtx, 24000, 1);
            
            const source = outputCtx.createBufferSource();
            source.buffer = buffer;
            source.connect(outputCtx.destination);
            
            nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputCtx.currentTime);
            source.start(nextStartTimeRef.current);
            nextStartTimeRef.current += buffer.duration;
            
            source.onended = () => {
              if (outputCtx.currentTime >= nextStartTimeRef.current - 0.1) {
                updateStatus(useVision ? 'VISION' : 'LISTENING');
              }
            };
          }

          // Handle Output Transcription (Lilly's words)
          if (message.serverContent?.outputTranscription) {
             setTranscription(prev => [...prev.slice(-10), `Lilly: ${message.serverContent.outputTranscription.text}`]);
          }
        },
        onerror: (e) => {
          console.error('Lilly Internal Error encountered:', e);
          updateStatus('ERROR');
          stopSession();
        },
        onclose: () => {
          updateStatus('IDLE');
          stopSession();
        },
      });

      sessionRef.current = await sessionPromise;
    } catch (err: any) {
      console.error("Failed to start voice:", err);
      if (err.message?.includes("not allowed by the user agent")) {
        alert("Browser blocked permissions. Please ensure you click the button and then allow the microphone/screen prompts that appear at the top of Chrome.");
      }
      updateStatus('ERROR');
      setIsActive(false);
    }
  };

  const stopSession = useCallback(() => {
    isSessionOpenRef.current = false;
    if (sessionRef.current) {
      try { sessionRef.current.close(); } catch(e) {}
      sessionRef.current = null;
    }
    if (visionIntervalRef.current) {
      clearInterval(visionIntervalRef.current);
      visionIntervalRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
    }
    setIsActive(false);
    setIsVisionActive(false);
    updateStatus('IDLE');
  }, [onStatusChange]);

  useEffect(() => {
    return () => stopSession();
  }, [stopSession]);

  return (
    <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 flex flex-col gap-4 shadow-xl">
      <div className="flex items-center justify-between">
        <h2 className="font-bold text-lg text-stone-100 flex items-center gap-2">
          <Icons.Mic />
          Lilly Core
        </h2>
        <div className="flex gap-2">
          {!isActive ? (
            <>
              <button
                onClick={() => startSession(false)}
                className="px-5 py-2.5 rounded-xl font-bold bg-stone-800 text-stone-200 hover:bg-stone-700 transition-all border border-stone-700"
              >
                Voice Only
              </button>
              <button
                onClick={() => startSession(true)}
                className="px-5 py-2.5 rounded-xl font-bold bg-sky-600 text-white hover:bg-sky-500 shadow-lg shadow-sky-600/20 flex items-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 12c0 1.7-1.3 3-3 3s-3-1.3-3-3 1.3-3 3-3 3 1.3 3 3Z"/><path d="M2.5 12c5.2-8 13.8-8 19 0-5.2 8-13.8 8-19 0Z"/></svg>
                Voice + Screen
              </button>
            </>
          ) : (
            <button
              onClick={stopSession}
              className="px-6 py-2.5 rounded-xl font-bold bg-red-900/30 text-red-400 border border-red-800 hover:bg-red-900/50"
            >
              Disconnect
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="h-56 bg-black/40 rounded-xl p-4 overflow-y-auto border border-white/5 flex flex-col gap-2 relative">
          <h3 className="text-[10px] text-stone-500 font-bold uppercase mb-2 tracking-widest sticky top-0 bg-stone-900/80">Intel Stream</h3>
          {transcription.map((t, i) => (
            <p key={i} className={`text-[13px] leading-relaxed ${t.includes('Lilly:') ? 'text-sky-300 font-semibold' : 'text-stone-400 italic'}`}>
              {t}
            </p>
          ))}
          {transcription.length === 0 && <p className="text-stone-700 text-xs italic">Waiting for voice input...</p>}
        </div>

        <div className="h-56 bg-stone-950 rounded-xl border border-stone-800 overflow-hidden relative group">
          <h3 className="absolute top-2 left-2 text-[10px] text-sky-500 font-bold uppercase tracking-widest z-10 bg-black/60 px-2 py-1 rounded">
            {isVisionActive ? 'Lilly Vision Feed' : 'No Vision Input'}
          </h3>
          {isVisionActive ? (
            <video ref={videoRef} className="w-full h-full object-cover opacity-60" muted playsInline />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-stone-700">
               <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-2 opacity-20"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
               <p className="text-[10px] font-mono tracking-tighter uppercase">Connect Screen Share</p>
            </div>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </div>
    </div>
  );
};
