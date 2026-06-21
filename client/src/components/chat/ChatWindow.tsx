import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, User, Shield } from 'lucide-react';

interface Message { role: 'user' | 'assistant'; content: string; timestamp?: Date; }

export default function ChatWindow({ messages, isLoading }: { messages: Message[]; isLoading: boolean }) {
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, isLoading]);

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
      {messages.length === 0 && (
        <div className="text-center py-16">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-cyan-500/10 flex items-center justify-center mb-4">
            <Shield className="w-8 h-8 text-cyan-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">NetAegis Junior Safety Assistant</h3>
          <p className="text-gray-400 text-sm max-w-md mx-auto">Hi there! 👋 I'm your AI safety assistant. Ask me anything about staying safe online!</p>
        </div>
      )}
      <AnimatePresence>
        {messages.map((msg, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}
            className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-purple-500/20' : 'bg-cyan-500/20'}`}>
              {msg.role === 'user' ? <User className="w-4 h-4 text-purple-400" /> : <Bot className="w-4 h-4 text-cyan-400" />}
            </div>
            <div className={`max-w-[75%] p-4 rounded-2xl text-sm leading-relaxed ${
              msg.role === 'user' ? 'bg-purple-500/10 border border-purple-500/20 text-gray-200' : 'bg-[#0c1020] border border-white/[0.06] text-gray-300'
            }`}>
              {msg.content.split('\n').map((line, j) => <p key={j} className={j > 0 ? 'mt-2' : ''}>{line}</p>)}
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      {isLoading && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/20 flex items-center justify-center"><Bot className="w-4 h-4 text-cyan-400" /></div>
          <div className="p-4 rounded-2xl bg-[#0c1020] border border-white/[0.06]">
            <div className="flex gap-1">
              {[0, 1, 2].map(i => <motion.div key={i} animate={{ opacity: [0.3, 1, 0.3] }} transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }} className="w-2 h-2 rounded-full bg-cyan-400" />)}
            </div>
          </div>
        </motion.div>
      )}
      <div ref={bottomRef} />
    </div>
  );
}
