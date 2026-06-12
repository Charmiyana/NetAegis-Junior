import { motion } from 'framer-motion';
import { Shield, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface Activity {
  _id?: string;
  threatType: string;
  severity: string;
  platform: string;
  message?: string;
  createdAt: string;
  status?: string;
  child?: { name: string };
}

const severityConfig: Record<string, { color: string; bg: string; icon: any }> = {
  critical: { color: 'text-red-400', bg: 'bg-red-500/10', icon: AlertTriangle },
  high: { color: 'text-orange-400', bg: 'bg-orange-500/10', icon: AlertTriangle },
  moderate: { color: 'text-amber-400', bg: 'bg-amber-500/10', icon: Shield },
  low: { color: 'text-blue-400', bg: 'bg-blue-500/10', icon: Shield },
  safe: { color: 'text-emerald-400', bg: 'bg-emerald-500/10', icon: CheckCircle },
};

export default function ActivityTimeline({ activities }: { activities: Activity[] }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}
      className="p-6 rounded-2xl bg-[#0c1020]/80 backdrop-blur-xl border border-white/[0.06]">
      <h3 className="text-lg font-semibold text-white mb-4">Recent Activity</h3>
      <div className="space-y-1 max-h-[400px] overflow-y-auto scrollbar-thin">
        {activities.length === 0 ? (
          <div className="text-center py-10 text-gray-500">
            <Shield className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p>No recent activity</p>
          </div>
        ) : (
          activities.map((activity, i) => {
            const config = severityConfig[activity.severity] || severityConfig.safe;
            const Icon = config.icon;
            return (
              <motion.div key={activity._id || i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="flex items-start gap-3 p-3 rounded-xl hover:bg-white/[0.02] transition-colors group">
                <div className={`p-2 rounded-lg ${config.bg} flex-shrink-0 mt-0.5`}>
                  <Icon className={`w-4 h-4 ${config.color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${config.color} capitalize`}>{activity.threatType?.replace(/_/g, ' ')}</span>
                    <span className="text-xs text-gray-600">•</span>
                    <span className="text-xs text-gray-500 capitalize">{activity.platform}</span>
                  </div>
                  {activity.child?.name && <p className="text-xs text-gray-400 mt-0.5">{activity.child.name}</p>}
                  <div className="flex items-center gap-1 mt-1 text-xs text-gray-600">
                    <Clock className="w-3 h-3" />
                    {(() => { try { return formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true }); } catch { return 'recently'; } })()}
                  </div>
                </div>
                <span className={`text-xs px-2 py-0.5 rounded-full ${config.bg} ${config.color} capitalize font-medium`}>
                  {activity.severity}
                </span>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}
