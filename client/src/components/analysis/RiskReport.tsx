import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle, Shield, Info } from 'lucide-react';

interface RiskReportProps {
  data: { threatTypes: string[]; overallScore: number; riskLevel: string; confidence: number; explanation: string; recommendations: string[]; evidence?: any[]; } | null;
}

const riskColors: Record<string, { text: string; bg: string; border: string }> = {
  critical: { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
  high: { text: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
  moderate: { text: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  low: { text: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  safe: { text: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
};

export default function RiskReport({ data }: RiskReportProps) {
  if (!data) return null;
  const rc = riskColors[data.riskLevel] || riskColors.safe;
  const isSafe = data.overallScore < 20;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      {/* Score Header */}
      <div className={`p-6 rounded-2xl ${rc.bg} border ${rc.border}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`w-16 h-16 rounded-2xl ${rc.bg} flex items-center justify-center`}>
              {isSafe ? <CheckCircle className={`w-8 h-8 ${rc.text}`} /> : <AlertTriangle className={`w-8 h-8 ${rc.text}`} />}
            </div>
            <div>
              <h3 className={`text-2xl font-bold ${rc.text}`}>Risk Score: {data.overallScore}/100</h3>
              <p className={`text-sm ${rc.text} capitalize font-medium`}>{data.riskLevel} Risk</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500">Confidence</p>
            <p className="text-lg font-bold text-white">{Math.round(data.confidence * 100)}%</p>
          </div>
        </div>
      </div>

      {/* Threat Types */}
      {data.threatTypes.length > 0 && (
        <div className="p-5 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06]">
          <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><Shield className="w-4 h-4 text-cyan-400" /> Detected Threats</h4>
          <div className="flex flex-wrap gap-2">
            {data.threatTypes.map(t => (
              <span key={t} className={`px-3 py-1 rounded-lg text-xs font-medium ${rc.bg} ${rc.text} border ${rc.border} capitalize`}>{t.replace(/_/g, ' ')}</span>
            ))}
          </div>
        </div>
      )}

      {/* AI Explanation */}
      <div className="p-5 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06]">
        <h4 className="text-sm font-semibold text-white mb-3 flex items-center gap-2"><Info className="w-4 h-4 text-cyan-400" /> AI Analysis</h4>
        <p className="text-sm text-gray-300 leading-relaxed">{data.explanation}</p>
      </div>

      {/* Recommendations */}
      {data.recommendations?.length > 0 && (
        <div className="p-5 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06]">
          <h4 className="text-sm font-semibold text-white mb-3">Recommendations</h4>
          <div className="space-y-2">
            {data.recommendations.map((r, i) => (
              <div key={i} className="flex items-start gap-2">
                <CheckCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-gray-300">{r}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  );
}
