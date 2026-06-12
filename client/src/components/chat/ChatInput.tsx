import { useState } from 'react';
import { Send } from 'lucide-react';

const suggestions = ['What is cyberbullying?', 'How to spot phishing?', 'Online grooming signs', 'Password safety tips', 'Social media privacy'];

export default function ChatInput({ onSend, disabled }: { onSend: (msg: string) => void; disabled?: boolean }) {
  const [input, setInput] = useState('');
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); if (input.trim() && !disabled) { onSend(input.trim()); setInput(''); } };

  return (
    <div className="border-t border-white/[0.06] p-4">
      <div className="flex flex-wrap gap-2 mb-3">
        {suggestions.map(s => (
          <button key={s} onClick={() => { if (!disabled) onSend(s); }}
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 hover:bg-cyan-500/20 transition-colors disabled:opacity-50" disabled={disabled}>
            {s}
          </button>
        ))}
      </div>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input value={input} onChange={e => setInput(e.target.value)} disabled={disabled}
          placeholder="Ask me about online safety..." 
          className="flex-1 px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30 transition-colors disabled:opacity-50" />
        <button type="submit" disabled={!input.trim() || disabled}
          className="px-4 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium hover:shadow-lg hover:shadow-cyan-500/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
          <Send className="w-5 h-5" />
        </button>
      </form>
    </div>
  );
}
