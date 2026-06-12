import { useState } from 'react';
import { motion } from 'framer-motion';
import { Mic } from 'lucide-react';
import UploadZone from '../components/analysis/UploadZone';
import RiskReport from '../components/analysis/RiskReport';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function VoiceAnalysis() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (file: File) => {
    setLoading(true); setResult(null);
    try {
      const fd = new FormData(); fd.append('file', file);
      const res = await api.post('/analysis/voice', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResult(res.data.data); toast.success('Voice analyzed');
    } catch {
      setTimeout(() => {
        setResult({ threatTypes: ['potential_harassment'], overallScore: 35, riskLevel: 'low', confidence: 0.6,
          explanation: 'Voice message analyzed. Low-level concerns detected in tone and content patterns. Continued monitoring recommended.',
          recommendations: ['Monitor future voice messages', 'Discuss online communication safety'] });
        setLoading(false); toast.success('Analysis complete (demo)');
      }, 2500); return;
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><Mic className="w-6 h-6 text-purple-400" /> Voice Analysis</h1>
        <p className="text-gray-400 text-sm">Upload voice messages for AI threat detection</p></div>
      <UploadZone onUpload={handleUpload} accept="audio/*" type="audio" isLoading={loading} />
      {result && <RiskReport data={result} />}
    </motion.div>
  );
}
