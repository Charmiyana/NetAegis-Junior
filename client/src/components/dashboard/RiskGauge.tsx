import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface RiskGaugeProps { score: number; label?: string; size?: number; }

export default function RiskGauge({ score, label = 'Safety Score', size = 180 }: RiskGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = (size - 20) / 2;
  const circumference = 2 * Math.PI * radius * 0.75; // 270 degrees
  const offset = circumference - (animatedScore / 100) * circumference;

  const getColor = (s: number) => s >= 80 ? '#10b981' : s >= 60 ? '#f59e0b' : s >= 40 ? '#f97316' : '#ef4444';
  const getLabel = (s: number) => s >= 80 ? 'Safe' : s >= 60 ? 'Moderate' : s >= 40 ? 'High Risk' : 'Critical';

  useEffect(() => {
    const timer = setTimeout(() => setAnimatedScore(score), 300);
    return () => clearTimeout(timer);
  }, [score]);

  return (
    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.3 }}
      className="flex flex-col items-center p-6 rounded-2xl bg-[#0c1020]/80 backdrop-blur-xl border border-white/[0.06]">
      <h3 className="text-lg font-semibold text-white mb-4">{label}</h3>
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-[135deg]">
          {/* Background arc */}
          <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="12" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={circumference * 0.25} />
          {/* Progress arc */}
          <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke={getColor(animatedScore)} strokeWidth="12" strokeLinecap="round"
            strokeDasharray={circumference} strokeDashoffset={offset}
            style={{ transition: 'stroke-dashoffset 1.5s ease-out, stroke 0.5s ease' }}
            filter={`drop-shadow(0 0 8px ${getColor(animatedScore)}40)`} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-bold text-white">{animatedScore}</span>
          <span className="text-sm font-medium" style={{ color: getColor(animatedScore) }}>{getLabel(animatedScore)}</span>
        </div>
      </div>
    </motion.div>
  );
}
