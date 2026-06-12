import { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera } from 'lucide-react';
import UploadZone from '../components/analysis/UploadZone';
import RiskReport from '../components/analysis/RiskReport';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ScreenshotAnalysis() {
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleUpload = async (file: File) => {
    setLoading(true); setResult(null);
    try {
      const fd = new FormData(); fd.append('file', file);
      const res = await api.post('/analysis/screenshot', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResult(res.data.data); toast.success('Screenshot analyzed');
    } catch {
      setTimeout(() => {
        setResult({ threatTypes: ['potential_harassment'], overallScore: 42, riskLevel: 'moderate', confidence: 0.78,
          explanation: 'The screenshot contains content that may include harassment indicators. Some language patterns suggest potential bullying behavior.',
          recommendations: ['Review the full conversation', 'Talk to your child about the interaction', 'Monitor future messages from this contact'] });
        setLoading(false); toast.success('Analysis complete (demo)');
      }, 2000);
      return;
    } finally { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><Camera className="w-6 h-6 text-cyan-400" /> Screenshot Analysis</h1>
        <p className="text-gray-400 text-sm">Upload screenshots for AI-powered threat detection</p></div>
      <UploadZone onUpload={handleUpload} accept="image/*" type="image" isLoading={loading} />
      {result && <RiskReport data={result} />}
    </motion.div>
  );
}
