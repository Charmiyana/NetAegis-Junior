// NetAegis Junior - Badge Component

import { motion } from 'framer-motion';
import {
  Shield, ShieldAlert, ShieldCheck, ShieldX, AlertTriangle,
} from 'lucide-react';
import type { RiskLevel, ThreatSeverity } from '../../types';

interface BadgeProps {
  level?: RiskLevel;
  severity?: ThreatSeverity;
  label?: string;
  size?: 'sm' | 'md';
  pulse?: boolean;
  className?: string;
}

const riskConfig: Record<string, { bg: string; text: string; border: string; icon: typeof Shield }> = {
  safe: { bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30', icon: ShieldCheck },
  low: { bg: 'bg-blue-500/15', text: 'text-blue-400', border: 'border-blue-500/30', icon: Shield },
  moderate: { bg: 'bg-amber-500/15', text: 'text-amber-400', border: 'border-amber-500/30', icon: AlertTriangle },
  high: { bg: 'bg-orange-500/15', text: 'text-orange-400', border: 'border-orange-500/30', icon: ShieldAlert },
  critical: { bg: 'bg-red-500/15', text: 'text-red-400', border: 'border-red-500/30', icon: ShieldX },
};

const severityToRisk: Record<string, string> = {
  low: 'low',
  medium: 'moderate',
  high: 'high',
  critical: 'critical',
};

const riskLabels: Record<string, string> = {
  safe: 'Safe',
  low: 'Low',
  moderate: 'Moderate',
  high: 'High',
  critical: 'Critical',
};

export function RiskBadge({
  level,
  severity,
  label,
  size = 'md',
  pulse = false,
  className = '',
}: BadgeProps) {
  const key = level ?? (severity ? severityToRisk[severity] : 'safe') ?? 'safe';
  const config = riskConfig[key] ?? riskConfig.safe;
  const displayLabel = label ?? riskLabels[key] ?? key;
  const Icon = config.icon;

  const shouldPulse = pulse || key === 'critical';

  return (
    <motion.span
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`
        inline-flex items-center gap-1.5 font-semibold border rounded-full
        ${config.bg} ${config.text} ${config.border}
        ${size === 'sm' ? 'px-2 py-0.5 text-[10px]' : 'px-3 py-1 text-xs'}
        ${shouldPulse ? 'animate-pulse' : ''}
        ${className}
      `}
    >
      <Icon size={size === 'sm' ? 10 : 12} />
      {displayLabel}
    </motion.span>
  );
}

export default RiskBadge;
