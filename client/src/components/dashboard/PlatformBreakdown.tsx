import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface PlatformData { platform: string; count: number; avgScore: number; }

const COLORS = ['#00d4ff', '#7c3aed', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#6366f1', '#14b8a6'];

const CustomTooltip = ({ active, payload }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#0c1020]/95 backdrop-blur-xl border border-white/10 rounded-xl px-4 py-3 shadow-xl">
      <p className="text-sm font-medium text-white capitalize">{payload[0].name}</p>
      <p className="text-xs text-gray-400">{payload[0].value} threats detected</p>
    </div>
  );
};

export default function PlatformBreakdown({ data }: { data: PlatformData[] }) {
  const chartData = data.length > 0 ? data.map(d => ({ name: d.platform, value: d.count })) :
    [{ name: 'WhatsApp', value: 8 }, { name: 'Instagram', value: 5 }, { name: 'Discord', value: 3 }, { name: 'Gmail', value: 2 }];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
      className="p-6 rounded-2xl bg-[#0c1020]/80 backdrop-blur-xl border border-white/[0.06]">
      <h3 className="text-lg font-semibold text-white mb-4">Platform Breakdown</h3>
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie data={chartData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={4} dataKey="value" strokeWidth={0}>
            {chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
      <div className="grid grid-cols-2 gap-2 mt-2">
        {chartData.map((item, i) => (
          <div key={item.name} className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
            <span className="text-xs text-gray-400 capitalize truncate">{item.name}</span>
            <span className="text-xs text-gray-500 ml-auto">{item.value}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
