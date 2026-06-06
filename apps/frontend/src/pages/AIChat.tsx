import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Trash2, Sparkles, Globe, Mic, MicOff } from 'lucide-react';
import { chatAPI, voiceAPI } from '../services/api';
import { useChatStore } from '../stores/chatStore';
import { useAuthStore } from '../stores/authStore';
import { LANGUAGES } from '../lib/utils';

const SUGGESTED_QUERIES = {
  hi: ['Aaj ka collection kitna hua?', 'Mera stock kab khatam hoga?', 'Loan ke liye eligible hoon?', 'GST kaise file karein?', 'Is mahine ka profit batao'],
  en: ['What is today\'s revenue?', 'Show my stock alerts', 'Am I eligible for a loan?', 'How to file GST?', 'Analyze my sales trends'],
};

export default function AIChat() {
  const { messages, isLoading, language, sessionId, addMessage, setLoading, setLanguage, setSessionId, clearMessages } = useChatStore();
  const { merchant } = useAuthStore();
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const welcomeAddedRef = useRef(false);

  const effectiveLang = language || merchant?.preferredLanguage || 'hi';
  const suggestions = SUGGESTED_QUERIES[effectiveLang as keyof typeof SUGGESTED_QUERIES] || SUGGESTED_QUERIES.hi;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (!welcomeAddedRef.current && messages.length === 0) {
      welcomeAddedRef.current = true;
      addMessage({
        id: 'welcome',
        role: 'assistant',
        content: effectiveLang === 'hi'
          ? `Namaste! 🙏 Main aapka AI Business Assistant hoon.\n\nAap mujhse pooch sakte hain:\n• 📊 Sales aur revenue ke baare mein\n• 📦 Stock aur inventory alerts\n• 💰 Loan eligibility\n• 📋 GST aur tax advice\n• 📈 Business recommendations\n\nKya jaanna chahte hain?`
          : `Hello! 👋 I'm your AI Business Assistant.\n\nYou can ask me about:\n• 📊 Sales and revenue\n• 📦 Stock and inventory\n• 💰 Loan eligibility\n• 📋 GST and tax advice\n• 📈 Business insights\n\nWhat would you like to know?`,
        language: effectiveLang,
        timestamp: new Date(),
      });
    }
  }, []);

  const sendMessage = async (text?: string) => {
    const msg = text || input.trim();
    if (!msg || isLoading) return;

    setInput('');
    const userMsg = { id: Date.now().toString(), role: 'user' as const, content: msg, language: effectiveLang, timestamp: new Date() };
    addMessage(userMsg);
    setLoading(true);

    try {
      const res = await chatAPI.sendMessage({ message: msg, language: effectiveLang, sessionId: sessionId || undefined });
      const { message: responseText, sessionId: sid } = res.data.data;
      if (sid && !sessionId) setSessionId(sid);
      addMessage({ id: Date.now().toString() + 'a', role: 'assistant', content: responseText, language: effectiveLang, timestamp: new Date() });
    } catch {
      addMessage({
        id: Date.now().toString() + 'err',
        role: 'assistant',
        content: effectiveLang === 'hi' ? 'Maafi kijiye, kuch technical issue hua. Dobara try karein.' : 'Sorry, there was a technical issue. Please try again.',
        language: effectiveLang,
        timestamp: new Date(),
      });
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4') ? 'audio/mp4'
        : '';
      const mr = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      audioChunksRef.current = [];
      mr.ondataavailable = (e) => audioChunksRef.current.push(e.data);
      mr.onstop = async () => {
        const recordedMime = mr.mimeType;
        const ext = recordedMime.includes('mp4') ? 'mp4' : 'webm';
        const blob = new Blob(audioChunksRef.current, { type: recordedMime });
        const formData = new FormData();
        formData.append('audio', blob, `recording.${ext}`);
        formData.append('language', effectiveLang);
        setLoading(true);
        try {
          const res = await voiceAPI.query(formData);
          const { userText, responseText } = res.data.data;
          if (userText) addMessage({ id: Date.now().toString(), role: 'user', content: userText, language: effectiveLang, timestamp: new Date() });
          if (responseText) addMessage({ id: Date.now().toString() + 'a', role: 'assistant', content: responseText, language: effectiveLang, timestamp: new Date() });
        } catch {
          addMessage({ id: 'err', role: 'assistant', content: 'Voice processing failed. Please try again.', language: effectiveLang, timestamp: new Date() });
        } finally {
          setLoading(false);
        }
        stream.getTracks().forEach(t => t.stop());
      };
      mr.start();
      mediaRecorderRef.current = mr;
      setIsRecording(true);
    } catch {
      alert('Microphone permission denied');
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
  };

  return (
    <div className="flex flex-col h-full max-h-[calc(100vh-8rem)] bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gradient-to-r from-[#002970] to-[#00BAF2]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white font-semibold text-sm">Business Assistant</p>
            <p className="text-white/70 text-xs">Hindi · English · 6 more languages</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <select
            value={effectiveLang}
            onChange={(e) => setLanguage(e.target.value)}
            className="bg-white/20 text-white text-xs rounded-lg px-2 py-1 border border-white/30 outline-none"
          >
            {LANGUAGES.map(l => (
              <option key={l.code} value={l.code} className="text-gray-800">{l.flag} {l.name}</option>
            ))}
          </select>
          <button onClick={() => clearMessages()} className="text-white/70 hover:text-white">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#00BAF2] to-[#002970] flex items-center justify-center mr-2 flex-shrink-0 mt-1">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
            )}
            <div className={`max-w-[75%] rounded-2xl px-4 py-3 text-sm ${
              msg.role === 'user'
                ? 'bg-gradient-to-br from-[#00BAF2] to-[#002970] text-white rounded-tr-sm'
                : 'bg-gray-50 text-gray-800 rounded-tl-sm border border-gray-100'
            }`}>
              <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
              <p className={`text-[10px] mt-1 ${msg.role === 'user' ? 'text-white/60' : 'text-gray-400'}`}>
                {new Date(msg.timestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </motion.div>
        ))}

        {isLoading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-[#00BAF2] to-[#002970] flex items-center justify-center mr-2">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="bg-gray-50 rounded-2xl px-4 py-3 border border-gray-100">
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <motion.div key={i} className="w-2 h-2 bg-[#00BAF2] rounded-full"
                    animate={{ scale: [1, 1.4, 1] }} transition={{ repeat: Infinity, delay: i * 0.2, duration: 0.8 }} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggestions */}
      {messages.length <= 2 && (
        <div className="px-4 pb-2">
          <p className="text-xs text-gray-400 mb-2">Suggested:</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.slice(0, 3).map((q) => (
              <button key={q} onClick={() => sendMessage(q)}
                className="text-xs bg-[#00BAF2]/10 text-[#00BAF2] px-3 py-1.5 rounded-full hover:bg-[#00BAF2]/20 transition-colors">
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 border-t border-gray-100">
        <div className="flex items-center gap-2 bg-gray-50 rounded-xl px-4 py-2 border border-gray-200 focus-within:border-[#00BAF2] transition-colors">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            placeholder={effectiveLang === 'hi' ? 'Yahan type karein...' : 'Type your question...'}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-gray-400"
            disabled={isLoading}
          />
          <button
            onClick={isRecording ? stopRecording : startRecording}
            className={`p-1.5 rounded-lg transition-colors ${isRecording ? 'bg-red-100 text-red-500' : 'text-gray-400 hover:text-[#00BAF2]'}`}
          >
            {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>
          <button
            onClick={() => sendMessage()}
            disabled={!input.trim() || isLoading}
            className="w-8 h-8 bg-gradient-to-br from-[#00BAF2] to-[#002970] rounded-lg flex items-center justify-center disabled:opacity-50 transition-opacity"
          >
            <Send className="w-3.5 h-3.5 text-white" />
          </button>
        </div>
        {isRecording && (
          <p className="text-xs text-red-500 text-center mt-2 animate-pulse">
            🔴 Recording... Click mic to stop
          </p>
        )}
      </div>
    </div>
  );
}
