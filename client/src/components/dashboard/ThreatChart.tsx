import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ThreatChartProps {
  data: Array<{ day: string; threats: number }>;
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0c1020]/95 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 shadow-xl">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="text-lg font-bold text-cyan-400">{payload[0].value} threats</p>
    </div>
  );
};

export default function ThreatChart({ data }: ThreatChartProps) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
      className="p-6 rounded-2xl bg-[#0c1020]/80 backdrop-blur-xl border border-white/[0.06]">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-white">Threat Trends</h3>
          <p className="text-sm text-gray-400">Last 7 days activity</p>
        </div>
        <div className="flex gap-2">
          {['1W', '1M', '3M'].map((period, i) => (
            <button key={period} className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${i === 0 ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20' : 'text-gray-500 hover:text-gray-300'}`}>
              {period}
            </button>
          ))}
        </div>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <AreaChart data={data} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
          <defs>
            <linearGradient id="threatGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#00d4ff" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
          <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: '#6b7280' }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="threats" stroke="#00d4ff" strokeWidth={2.5} fill="url(#threatGrad)" dot={{ fill: '#00d4ff', strokeWidth: 0, r: 4 }} activeDot={{ r: 6, fill: '#00d4ff', stroke: '#0a0e1a', strokeWidth: 3 }} />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>
  );
}
