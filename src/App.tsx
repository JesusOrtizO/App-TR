import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, RefreshCw, MessageSquare, Briefcase, Heart, Zap, AlertCircle, Copy, Check } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { rewriteMessage } from './services/gemini';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const TONES = [
  { id: 'Profesional', icon: Briefcase, label: 'Profesional', color: 'text-blue-600 bg-blue-50' },
  { id: 'Amable', icon: Heart, label: 'Amable', color: 'text-pink-600 bg-pink-50' },
  { id: 'Directo', icon: Zap, label: 'Directo', color: 'text-orange-600 bg-orange-50' },
  { id: 'Empático', icon: MessageSquare, label: 'Empático', color: 'text-emerald-600 bg-emerald-50' },
];

const CONTEXTS = [
  'Trabajo',
  'Escuela',
  'Pareja',
  'Amistad',
  'Cliente',
  'Desconocido',
  'Otro',
];

export default function App() {
  const [message, setMessage] = useState('');
  const [context, setContext] = useState('');
  const [tone, setTone] = useState('');
  const [result, setResult] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleRewrite = async () => {
    if (!message.trim()) {
      setError('Por favor, ingresa un mensaje.');
      return;
    }
    if (!context) {
      setError('Por favor, especifica el contexto.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const output = await rewriteMessage(message, context, tone);
      setResult(output || '');
    } catch (err) {
      console.error(err);
      setError('Hubo un error al procesar tu solicitud. Inténtalo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#f5f5f5] text-slate-900 font-sans p-4 md:p-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Header */}
        <header className="text-center space-y-2">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl font-bold tracking-tight text-slate-900"
          >
            Reescritor de Mensajes
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-slate-500"
          >
            Mejora la claridad y el tono de tus comunicaciones en segundos.
          </motion.p>
        </header>

        {/* Main Input Card */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-3xl shadow-sm border border-black/5 p-6 md:p-8 space-y-6"
        >
          {/* Message Input */}
          <div className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 ml-1">
              Mensaje Original
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escribe aquí el mensaje que quieres mejorar..."
              className="w-full min-h-[120px] p-4 rounded-2xl bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Context Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 ml-1">
                Contexto
              </label>
              <select
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="w-full p-3 rounded-xl bg-slate-50 border border-slate-200 focus:border-indigo-500 outline-none appearance-none cursor-pointer"
              >
                <option value="" disabled>Selecciona un contexto</option>
                {CONTEXTS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Tone Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-400 ml-1">
                Tono (Opcional)
              </label>
              <div className="flex flex-wrap gap-2">
                {TONES.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setTone(tone === t.id ? '' : t.id)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-full text-sm font-medium transition-all border",
                      tone === t.id 
                        ? cn(t.color, "border-current shadow-sm")
                        : "bg-white border-slate-200 text-slate-600 hover:border-slate-300"
                    )}
                  >
                    <t.icon size={14} />
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex items-center gap-2 text-red-600 bg-red-50 p-3 rounded-xl text-sm"
            >
              <AlertCircle size={16} />
              {error}
            </motion.div>
          )}

          <button
            onClick={handleRewrite}
            disabled={isLoading}
            className="w-full bg-slate-900 text-white py-4 rounded-2xl font-semibold flex items-center justify-center gap-2 hover:bg-slate-800 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <RefreshCw className="animate-spin" size={20} />
            ) : (
              <Send size={20} />
            )}
            {isLoading ? 'Procesando...' : 'Reescribir Mensaje'}
          </button>
        </motion.div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between px-1">
                <h2 className="text-xl font-bold text-slate-900">Resultado</h2>
                <button
                  onClick={() => copyToClipboard(result)}
                  className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  {copied ? 'Copiado' : 'Copiar Todo'}
                </button>
              </div>
              
              <div className="bg-white rounded-3xl shadow-sm border border-black/5 p-6 md:p-8 overflow-hidden">
                <div className="prose prose-slate max-w-none">
                  {result.split('\n\n').map((block, idx) => (
                    <div key={idx} className="mb-6 last:mb-0 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                      <pre className="whitespace-pre-wrap font-sans text-slate-800 leading-relaxed">
                        {block}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer Info */}
        <footer className="text-center py-8">
          <p className="text-xs text-slate-400 uppercase tracking-[0.2em]">
            Potenciado por Gemini AI
          </p>
        </footer>
      </div>
    </div>
  );
}
