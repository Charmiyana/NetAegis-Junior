import { motion } from 'framer-motion';
import { AlertTriangle, Shield, CheckCircle, Eye, XCircle, Clock } from 'lucide-react';

interface AlertItem {
  _id?: string; threatType: string; severity: string; platform: string;
  riskScore: number; message?: string; createdAt: string; status?: string;
  child?: { name: string };
}

const sevMap: Record<string, { color: string; bg: string; border: string }> = {
  critical: { color: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20' },
  high: { color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/20' },
  moderate: { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  low: { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  safe: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
};

export default function AlertsList({ alerts, onView, onResolve, onDismiss }: {
  alerts: AlertItem[]; onView?: (id: string) => void; onResolve?: (id: string) => void; onDismiss?: (id: string) => void;
}) {
  if (!alerts.length) return (
    <div className="p-6 rounded-2xl bg-[#0c1020]/80 backdrop-blur-xl border border-white/[0.06] text-center py-16">
      <Shield className="w-12 h-12 mx-auto mb-3 text-emerald-400 opacity-50" />
      <p className="text-gray-400">No active alerts — all clear!</p>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5 }}
      className="p-6 rounded-2xl bg-[#0c1020]/80 backdrop-blur-xl border border-white/[0.06]">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-white">Recent Alerts</h3>
        <span className="text-xs px-2 py-1 rounded-full bg-red-500/10 text-red-400 font-medium">{alerts.length} active</span>
      </div>
      <div className="space-y-3 max-h-[350px] overflow-y-auto scrollbar-thin">
        {alerts.slice(0, 8).map((alert, i) => {
          const s = sevMap[alert.severity] || sevMap.safe;
          return (
            <motion.div key={alert._id || i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className={`p-4 rounded-xl border ${s.border} ${s.bg} hover:bg-white/[0.03] transition-all group`}>
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <AlertTriangle className={`w-4 h-4 ${s.color}`} />
                    <span className={`text-sm font-semibold ${s.color} capitalize`}>{alert.threatType?.replace(/_/g, ' ')}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${s.bg} ${s.color} font-medium uppercase`}>{alert.severity}</span>
                  </div>
                  <p className="text-xs text-gray-400 truncate">{alert.message?.substring(0, 80) || 'Threat detected'}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                    <span className="capitalize">{alert.platform}</span>
                    <span>Score: {alert.riskScore}/100</span>
                    {alert.child?.name && <span>{alert.child.name}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {onView && <button onClick={() => onView(alert._id || '')} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-cyan-400"><Eye className="w-4 h-4" /></button>}
                  {onResolve && <button onClick={() => onResolve(alert._id || '')} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-emerald-400"><CheckCircle className="w-4 h-4" /></button>}
                  {onDismiss && <button onClick={() => onDismiss(alert._id || '')} className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-red-400"><XCircle className="w-4 h-4" /></button>}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
