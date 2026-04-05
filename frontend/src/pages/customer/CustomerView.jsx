import { RefreshCw, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useCustomerChat } from '../../hooks/useCustomerChat';

export default function CustomerView() {
  const { restaurantId } = useParams();
  const {
    messages,
    restaurantInfo,
    loading,
    error,
    sendMessage,
  } = useCustomerChat(restaurantId);

  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const accentColor = restaurantInfo?.accent_color || '#f59e0b';

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;
    await sendMessage(input);
    setInput('');
  };

  if (!restaurantId) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-center px-6">
        <div className="max-w-md w-full rounded-2xl border border-slate-700 bg-slate-900/80 p-8 text-center">
          <h1 className="text-2xl font-bold tracking-tight">Scan Restaurant QR</h1>
          <p className="mt-3 text-sm text-slate-300">
            Please scan the restaurant QR code to open chat with a secure hotel ID in URL.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      <div className="border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full" style={{ backgroundColor: accentColor }}></div>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-white truncate">{restaurantInfo?.name || 'MenuMind Restaurant'}</h1>
            <p className="text-xs text-slate-400">Ask about our menu</p>
            {restaurantInfo?.rag_ready ? (
              <p className="text-[11px] text-emerald-300">RAG ready ({restaurantInfo.indexed_chunks} chunks indexed)</p>
            ) : (
              <p className="text-[11px] text-amber-300">Menu AI still processing or limited text extracted</p>
            )}
          </div>
        </div>
        <button className="p-2 hover:bg-slate-700/50 rounded-lg transition-colors text-slate-300" aria-label="Refresh">
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-4">
        {error && (
          <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
            {error}
          </div>
        )}
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
          >
            <div
              className={`max-w-xs sm:max-w-md rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.type === 'user'
                  ? 'bg-gradient-to-br from-slate-700 to-slate-600 text-white rounded-br-none'
                  : 'bg-slate-700/50 text-slate-100 rounded-bl-none border border-slate-600'
              }`}
            >
              {msg.text}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-slate-700/50 border border-slate-600 rounded-2xl rounded-bl-none px-4 py-3 flex gap-2">
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0s' }}></div>
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" style={{ animationDelay: '0.4s' }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="border-t border-slate-700 bg-slate-800/50 backdrop-blur-sm px-4 sm:px-6 py-4">
        <div className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about the menu..."
            className="flex-1 bg-slate-700/50 border border-slate-600 rounded-full px-4 py-3 text-white placeholder-slate-400 focus:outline-none focus:border-slate-500 focus:ring-1 focus:ring-slate-500 text-sm"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || loading}
            className="w-10 h-10 rounded-full flex items-center justify-center transition-all disabled:opacity-50"
            style={{ backgroundColor: accentColor }}
          >
            <Send size={18} className="text-white" />
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-2 text-center">Powered by MenuMind</p>
      </div>

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
