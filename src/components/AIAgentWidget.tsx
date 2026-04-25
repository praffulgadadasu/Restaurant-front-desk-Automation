'use client';

import { useCallback, useState, useRef, useEffect } from 'react';
import { Phone, PhoneOff, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function AIAgentWidget() {
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState<'disconnected' | 'connecting' | 'connected'>('disconnected');
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  const socketRef = useRef<WebSocket | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  useEffect(() => {
    setMounted(true);
    return () => {
      stopConversation();
    };
  }, []);

  const startConversation = useCallback(async () => {
    try {
      setStatus('connecting');
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      
      const socket = new WebSocket('ws://localhost:8000/ws/voice');
      socketRef.current = socket;
      
      let aiIsSpeaking = false; // Mutable flag to prevent echo loops, scoped for both onopen and onmessage
      let isProcessing = false; // Flag to indicate we are waiting for backend response

      socket.onopen = () => {
        setStatus('connected');
        console.log("Connected to Custom Telugu AI Server");
        
        // --- Frontend VAD & Raw Audio Capture ---
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
        audioContextRef.current = audioContext;
        
        const source = audioContext.createMediaStreamSource(stream);
        sourceRef.current = source;
        
        const processor = audioContext.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;
        
        source.connect(processor);
        processor.connect(audioContext.destination);
        
        let audioChunks: Float32Array[] = [];
        let silenceTimer: NodeJS.Timeout | null = null;
        let isRecording = false;
        
        const SILENCE_THRESHOLD = 0.005; // Lowered threshold to pick up quiet voices
        const SILENCE_DURATION = 600;  // 0.6 seconds of silence means user stopped talking (faster response!)
        const MAX_CHUNKS = 40; // ~10 seconds max recording to prevent freezing on background noise

        processor.onaudioprocess = (e) => {
          if (aiIsSpeaking || isProcessing) return; // DO NOT RECORD WHILE AI IS SPEAKING OR PROCESSING!
          
          const channelData = e.inputBuffer.getChannelData(0);
          
          // Calculate volume
          let sum = 0;
          for (let i = 0; i < channelData.length; i++) {
            sum += channelData[i] * channelData[i];
          }
          const rms = Math.sqrt(sum / channelData.length);

          if (rms > SILENCE_THRESHOLD) {
            // User is speaking!
            if (!isRecording) {
              console.log("User started speaking...");
              isRecording = true;
              audioChunks = [];
            }
            if (silenceTimer) clearTimeout(silenceTimer);
            silenceTimer = null;
            audioChunks.push(new Float32Array(channelData));
            
            // Force send if recording gets too long (e.g. 10 seconds of continuous noise)
            if (audioChunks.length >= MAX_CHUNKS) {
                console.log("Max duration reached, forcing send...");
                sendAudioChunk();
            }
            
          } else if (isRecording) {
            // Silence detected, keep accumulating but start timer
            audioChunks.push(new Float32Array(channelData));
            
            if (!silenceTimer) {
              silenceTimer = setTimeout(() => {
                console.log("User stopped speaking, sending audio to AI...");
                sendAudioChunk();
              }, SILENCE_DURATION);
            }
          }
          
          function sendAudioChunk() {
             isRecording = false;
             isProcessing = true; // Block further recording until backend replies!
             if (silenceTimer) {
                 clearTimeout(silenceTimer);
                 silenceTimer = null;
             }
             
             // Merge chunks
                const totalLength = audioChunks.reduce((acc, chunk) => acc + chunk.length, 0);
                const merged = new Float32Array(totalLength);
                let offset = 0;
                for (const chunk of audioChunks) {
                  merged.set(chunk, offset);
                  offset += chunk.length;
                }
                
                // Convert Float32Array to Base64
                const buffer = new Uint8Array(merged.buffer);
                let binary = '';
                // Process in chunks to avoid call stack size exceeded
                const chunkSize = 8192;
                for (let i = 0; i < buffer.length; i += chunkSize) {
                  binary += String.fromCharCode.apply(null, Array.from(buffer.slice(i, i + chunkSize)));
                }
                const base64Audio = btoa(binary);
                
             if (socket.readyState === WebSocket.OPEN) {
               socket.send(JSON.stringify({
                 type: 'audio_input',
                 audio_base64: base64Audio
               }));
             }
             
             audioChunks = [];
          }
        };
      };

      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        
        if (data.type === 'disconnect') {
            console.log("Backend signaled disconnect. Hanging up...");
            stopConversation();
            setIsOpen(false);
            return;
        }
        
        if (data.type === 'audio_output') {
          isProcessing = false; // Backend responded, unlock!
          aiIsSpeaking = true; // Block microphone
          setIsSpeaking(true); // Update UI
          console.log("AI Says:", data.text);
          
          const audio = new Audio("data:audio/wav;base64," + data.audio_base64);
          audio.onended = () => {
              aiIsSpeaking = false;
              setIsSpeaking(false);
          };
          audio.play().catch(e => {
            console.error("Error playing audio:", e);
            aiIsSpeaking = false;
            setIsSpeaking(false);
          });
        }
      };

      socket.onclose = () => {
        setStatus('disconnected');
        setIsSpeaking(false);
      };

    } catch (error) {
      console.error('Failed to start conversation:', error);
      setStatus('disconnected');
      alert("Microphone access is required to speak with the AI concierge.");
    }
  }, []);

  const stopConversation = useCallback(() => {
    if (processorRef.current && sourceRef.current) {
      sourceRef.current.disconnect();
      processorRef.current.disconnect();
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (socketRef.current) {
      socketRef.current.close();
    }
    setStatus('disconnected');
    setIsSpeaking(false);
  }, []);

  const toggleOpen = () => {
    if (!isOpen) {
      setIsOpen(true);
    } else {
      if (status === 'connected') {
        stopConversation();
      }
      setIsOpen(false);
    }
  };

  if (!mounted) return null;

  return (
    <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="mb-4 w-80 glass rounded-3xl p-6 shadow-2xl backdrop-blur-xl bg-slate-900/80 border border-white/10"
          >
            <div className="text-center">
              <h3 className="text-xl font-outfit font-bold text-white mb-1">AI Concierge</h3>
              <p className="text-sm text-slate-400 font-inter mb-6">
                {status === 'connected' 
                  ? (isSpeaking ? 'Agent is speaking...' : 'Agent is listening...') 
                  : status === 'connecting' ? 'Connecting...' : 'Ready to take your order'}
              </p>

              <div className="relative w-32 h-32 mx-auto mb-8 flex items-center justify-center">
                {status === 'connected' && (
                  <>
                    <motion.div
                      animate={{ 
                        scale: isSpeaking ? [1, 1.5, 1] : [1, 1.1, 1],
                        opacity: isSpeaking ? [0.5, 0.8, 0.5] : 0.3
                      }}
                      transition={{ duration: isSpeaking ? 1 : 2, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute inset-0 bg-amber-500 rounded-full blur-xl"
                    />
                    <motion.div
                      animate={{ scale: isSpeaking ? [1, 1.2, 1] : 1 }}
                      transition={{ duration: isSpeaking ? 0.5 : 2, repeat: Infinity, ease: "easeInOut" }}
                      className="absolute inset-4 bg-gradient-to-br from-amber-400 to-amber-600 rounded-full shadow-[0_0_30px_rgba(245,158,11,0.5)]"
                    />
                  </>
                )}
                {status !== 'connected' && (
                  <div className="absolute inset-4 bg-slate-800 rounded-full border border-slate-700 flex items-center justify-center">
                    <Phone className="w-8 h-8 text-slate-500" />
                  </div>
                )}
              </div>

              <div className="flex justify-center gap-4">
                {status !== 'connected' ? (
                  <button
                    onClick={startConversation}
                    disabled={status === 'connecting'}
                    className="flex-1 py-3 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold rounded-full font-inter transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {status === 'connecting' ? <Loader2 className="w-5 h-5 animate-spin" /> : <Phone className="w-5 h-5" />}
                    {status === 'connecting' ? 'Connecting' : 'Call Now'}
                  </button>
                ) : (
                  <button
                    onClick={stopConversation}
                    className="flex-1 py-3 px-4 bg-red-500 hover:bg-red-400 text-white font-semibold rounded-full font-inter transition-colors flex items-center justify-center gap-2"
                  >
                    <PhoneOff className="w-5 h-5" />
                    End Call
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleOpen}
        className="w-16 h-16 bg-amber-500 rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(245,158,11,0.4)] hover:shadow-[0_0_30px_rgba(245,158,11,0.6)] transition-shadow text-slate-950"
      >
        {isOpen ? <PhoneOff className="w-6 h-6" /> : <Phone className="w-6 h-6" />}
      </motion.button>
    </div>
  );
}
