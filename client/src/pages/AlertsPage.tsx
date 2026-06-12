import { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Shield, FileText } from 'lucide-react';
import RiskReport from '../components/analysis/RiskReport';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function AlertsPage() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    if (!text.trim()) { toast.error('Please enter text to analyze'); return; }
    setLoading(true);
    try {
      const res = await api.post('/threats/analyze', { text, platform: 'manual' });
      setResult(res.data.data);
      toast.success('Analysis complete');
    } catch {
      // Mock analysis for demo
      const lower = text.toLowerCase();
      const hasBully = /stupid|ugly|hate|kill|die|loser|fat/i.test(lower);
      const hasGroom = /secret|don't tell|how old|alone|send.*photo|meet.*up/i.test(lower);
      const hasPhish = /click.*link|verify.*account|password|urgent/i.test(lower);
      const hasScam = /won|prize|send.*money|investment|guaranteed/i.test(lower);
      const threats: string[] = [];
      let score = 10;
      if (hasBully) { threats.push('cyberbullying'); score += 30; }
      if (hasGroom) { threats.push('grooming'); score += 40; }
      if (hasPhish) { threats.push('phishing'); score += 25; }
      if (hasScam) { threats.push('scam'); score += 20; }
      score = Math.min(score, 100);
      const riskLevel = score >= 80 ? 'critical' : score >= 60 ? 'high' : score >= 40 ? 'moderate' : score >= 20 ? 'low' : 'safe';
      setResult({
        threatTypes: threats.length > 0 ? threats : ['none'], overallScore: score, riskLevel,
        confidence: 0.85, explanation: threats.length > 0 ? `Analysis detected potential ${threats.join(', ')} indicators in the text. The content contains patterns that match known threat categories.` : 'No significant threats detected. The content appears safe.',
        recommendations: threats.length > 0 ? ['Monitor future communications', 'Discuss online safety with your child', 'Consider blocking suspicious contacts'] : ['Continue monitoring', 'Maintain open communication'],
      });
      toast.success('Analysis complete (demo mode)');
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white">Analyze Text</h1><p className="text-gray-400 text-sm">Paste any conversation or message for AI threat analysis</p></div>

      <div className="p-6 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06]">
        <div className="flex items-center gap-2 mb-4">
          <FileText className="w-5 h-5 text-cyan-400" />
          <h3 className="text-white font-semibold">Enter text to analyze</h3>
        </div>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={6} placeholder="Paste conversation, message, or any text you want to analyze for threats..."
          className="w-full p-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30 resize-none transition-colors" />
        <div className="flex items-center justify-between mt-4">
          <span className="text-xs text-gray-500">{text.length} characters</span>
          <button onClick={handleAnalyze} disabled={loading || !text.trim()}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-cyan-500/25 transition-all disabled:opacity-50">
            {loading ? <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}><Shield className="w-5 h-5" /></motion.div> : <Send className="w-5 h-5" />}
            {loading ? 'Analyzing...' : 'Analyze'}
          </button>
        </div>
      </div>

      {result && <RiskReport data={result} />}
    </motion.div>
  );
}
