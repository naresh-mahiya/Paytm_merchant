import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Volume2, Loader2, Globe } from 'lucide-react';
import { voiceAPI } from '../services/api';
import { useAuthStore } from '../stores/authStore';
import { LANGUAGES } from '../lib/utils';

interface ConvEntry {
  id: string;
  userText: string;
  responseText: string;
  timestamp: Date;
}

export default function VoiceAssistant() {
  const { merchant } = useAuthStore();
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [language, setLanguage] = useState(merchant?.preferredLanguage || 'hi');
  const [conversation, setConversation] = useState<ConvEntry[]>([]);
  const [status, setStatus] = useState('Tap the mic to speak');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4'
        : '';
      const mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      audioChunksRef.current = [];
      mr.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      mr.onstop = () => processAudio(stream, mr.mimeType);
      mr.start();
      mediaRecorderRef.current = mr;
      setIsRecording(true);
      setStatus('Listening...');
    } catch {
      setStatus('Microphone permission denied. Please allow access.');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  const processAudio = async (stream: MediaStream, mimeType: string) => {
    stream.getTracks().forEach(t => t.stop());
    setIsProcessing(true);
    setStatus('Processing your voice...');

    try {
      const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(audioChunksRef.current, { type: mimeType });
      const formData = new FormData();
      formData.append('audio', blob, `recording.${ext}`);
      formData.append('language', language);

      const res = await voiceAPI.query(formData);
      const { userText, responseText, audioBase64 } = res.data.data;

      setConversation(prev => [{
        id: Date.now().toString(),
        userText: userText || '...',
        responseText,
        timestamp: new Date(),
      }, ...prev.slice(0, 9)]);

      setStatus('Playing response...');
      if (audioBase64) {
        await playAudio(audioBase64);
      } else {
        setStatus('Response received (TTS not configured)');
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Could not process voice. Please speak clearly and try again.';
      setStatus(msg);
    } finally {
      setIsProcessing(false);
      setTimeout(() => setStatus('Tap the mic to speak'), 3000);
    }
  };

  const playAudio = (base64: string): Promise<void> => {
    return new Promise((resolve) => {
      const audio = new Audio(`data:audio/wav;base64,${base64}`);
      audioRef.current = audio;
      setIsSpeaking(true);
      audio.onended = () => { setIsSpeaking(false); resolve(); };
      audio.onerror = () => { setIsSpeaking(false); resolve(); };
      audio.play().catch(() => { setIsSpeaking(false); resolve(); });
    });
  };

  const isActive = isRecording || isProcessing || isSpeaking;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Hero Card */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="gradient-paytm rounded-2xl p-8 text-white text-center relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative z-10">
          <h1 className="text-2xl font-bold mb-2">बोलिये, हम सुन रहे हैं</h1>
          <p className="text-white/80 text-sm">Hindi, Tamil, Telugu, Marathi — apni bhasha mein baat karein</p>

          {/* Language Selector */}
          <div className="flex items-center justify-center gap-2 mt-4">
            <Globe className="w-4 h-4 text-white/70" />
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="bg-white/20 text-white text-sm rounded-lg px-3 py-1.5 border border-white/30 outline-none backdrop-blur"
            >
              {LANGUAGES.map(l => (
                <option key={l.code} value={l.code} className="text-gray-800">{l.flag} {l.name}</option>
              ))}
            </select>
          </div>
        </div>
      </motion.div>

      {/* Voice Control */}
      <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm text-center">
        {/* Animated Mic Button */}
        <div className="relative inline-flex items-center justify-center mb-6">
          {isRecording && (
            <>
              <motion.div
                className="absolute rounded-full bg-red-500/20"
                animate={{ scale: [1, 2], opacity: [0.6, 0] }}
                transition={{ repeat: Infinity, duration: 1.5 }}
                style={{ width: 120, height: 120 }}
              />
              <motion.div
                className="absolute rounded-full bg-red-500/10"
                animate={{ scale: [1, 2.5], opacity: [0.4, 0] }}
                transition={{ repeat: Infinity, duration: 1.5, delay: 0.3 }}
                style={{ width: 120, height: 120 }}
              />
            </>
          )}
          {isSpeaking && (
            <motion.div
              className="absolute rounded-full bg-[#00BAF2]/20"
              animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
              transition={{ repeat: Infinity, duration: 1 }}
              style={{ width: 120, height: 120 }}
            />
          )}

          <button
            onClick={isRecording ? stopRecording : isProcessing ? undefined : startRecording}
            disabled={isProcessing}
            className={`relative z-10 w-24 h-24 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 ${
              isRecording
                ? 'bg-red-500 hover:bg-red-600 scale-110'
                : isSpeaking
                ? 'bg-[#00BAF2] scale-105'
                : isProcessing
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-gradient-to-br from-[#00BAF2] to-[#002970] hover:scale-105 active:scale-95'
            }`}
          >
            {isProcessing ? (
              <Loader2 className="w-10 h-10 text-white animate-spin" />
            ) : isRecording ? (
              <MicOff className="w-10 h-10 text-white" />
            ) : isSpeaking ? (
              <Volume2 className="w-10 h-10 text-white" />
            ) : (
              <Mic className="w-10 h-10 text-white" />
            )}
          </button>
        </div>

        {/* Voice Waveform */}
        {isRecording && (
          <div className="flex items-center justify-center gap-1 mb-4">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="w-1 bg-red-500 rounded-full"
                animate={{ height: [8, 24, 8] }}
                transition={{ repeat: Infinity, delay: i * 0.1, duration: 0.6 }}
              />
            ))}
          </div>
        )}

        {isSpeaking && (
          <div className="flex items-center justify-center gap-1 mb-4">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="w-1 bg-[#00BAF2] rounded-full"
                animate={{ height: [8, 24, 8] }}
                transition={{ repeat: Infinity, delay: i * 0.1, duration: 0.6 }}
              />
            ))}
          </div>
        )}

        <p className="text-gray-600 text-sm font-medium">{status}</p>
        {!isActive && (
          <p className="text-gray-400 text-xs mt-1">
            {language === 'hi' ? 'Kuch bhi poochein apne business ke baare mein' : 'Ask anything about your business'}
          </p>
        )}

        {/* Quick Commands */}
        <div className="mt-6 grid grid-cols-2 gap-2 text-left">
          <p className="text-xs text-gray-400 col-span-2 font-medium">Try saying:</p>
          {(language === 'hi'
            ? ['Aaj ka collection?', 'Stock kitna bacha?', 'Loan eligible hoon?', 'Kal ka forecast?']
            : ['Today\'s revenue?', 'Check my stock', 'Loan eligibility?', 'Sales forecast?']
          ).map((q) => (
            <div key={q} className="bg-gray-50 rounded-xl px-3 py-2 text-xs text-gray-600 border border-gray-100">
              "{q}"
            </div>
          ))}
        </div>
      </div>

      {/* Conversation History */}
      <AnimatePresence>
        {conversation.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
            <h3 className="text-sm font-semibold text-gray-600">Recent Conversations</h3>
            {conversation.map((entry) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm"
              >
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-6 h-6 rounded-full bg-[#002970] flex items-center justify-center flex-shrink-0">
                    <Mic className="w-3 h-3 text-white" />
                  </div>
                  <p className="text-sm text-gray-700 font-medium">{entry.userText}</p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-[#00BAF2] flex items-center justify-center flex-shrink-0">
                    <Volume2 className="w-3 h-3 text-white" />
                  </div>
                  <p className="text-sm text-gray-600">{entry.responseText}</p>
                </div>
                <p className="text-[10px] text-gray-400 mt-2 text-right">
                  {entry.timestamp.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
