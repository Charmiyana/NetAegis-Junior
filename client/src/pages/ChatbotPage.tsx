import { useState } from 'react';
import { motion } from 'framer-motion';
import ChatWindow from '../components/chat/ChatWindow';
import ChatInput from '../components/chat/ChatInput';
import api from '../services/api';

interface Message { role: 'user' | 'assistant'; content: string; timestamp?: Date; }

export default function ChatbotPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [convId, setConvId] = useState<string | null>(null);

  const sendMessage = async (text: string) => {
    const userMsg: Message = { role: 'user', content: text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    try {
      const res = await api.post('/chatbot/message', { message: text, conversationId: convId });
      const { response, conversationId } = res.data.data;
      setConvId(conversationId);
      setMessages(prev => [...prev, { role: 'assistant', content: response, timestamp: new Date() }]);
    } catch {
      // Fallback responses
      const lower = text.toLowerCase();
      let response = "I'm NetAegis Junior's AI Safety Assistant! 🛡️ Ask me about cyberbullying, phishing, online grooming, privacy, or any other online safety topic!";
      if (lower.includes('bully')) response = "Cyberbullying is using technology to harass someone. If it happens to you:\n• Don't respond\n• Save evidence\n• Block the bully\n• Tell a trusted adult\n\nYou're never alone! 💙";
      else if (lower.includes('phish') || lower.includes('scam')) response = "Phishing tricks you into sharing personal info. Watch for:\n🚩 Urgent language\n🚩 Suspicious links\n🚩 Requests for passwords\n\nReal companies never ask for your password! ✅";
      else if (lower.includes('groom') || lower.includes('stranger')) response = "Online grooming warning signs:\n🚩 Asking to keep chats secret\n🚩 Requesting photos\n🚩 Too many compliments\n🚩 Wanting to meet in person\n\nAlways tell a trusted adult! 🛡️";
      else if (lower.includes('password')) response = "Password tips:\n✅ Use 12+ characters\n✅ Mix letters, numbers, symbols\n✅ Never share passwords\n✅ Use different passwords\n✅ Enable 2FA when possible 🔒";
      else if (lower.includes('privacy')) response = "Protect your privacy:\n🔒 Never share your address or phone\n🔒 Use privacy settings on social media\n🔒 Think before you post\n🔒 Don't accept unknown friend requests";
      setMessages(prev => [...prev, { role: 'assistant', content: response, timestamp: new Date() }]);
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col h-[calc(100vh-8rem)]">
      <div className="mb-4"><h1 className="text-2xl font-bold text-white">AI Safety Chatbot</h1><p className="text-gray-400 text-sm">Your friendly online safety assistant</p></div>
      <div className="flex-1 flex flex-col rounded-2xl bg-[#0c1020]/80 border border-white/[0.06] overflow-hidden">
        <ChatWindow messages={messages} isLoading={loading} />
        <ChatInput onSend={sendMessage} disabled={loading} />
      </div>
    </motion.div>
  );
}
