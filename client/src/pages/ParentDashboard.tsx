import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, Bell, AlertTriangle, Smartphone, RefreshCw } from 'lucide-react';
import StatCard from '../components/dashboard/StatCard';
import ThreatChart from '../components/dashboard/ThreatChart';
import ActivityTimeline from '../components/dashboard/ActivityTimeline';
import RiskGauge from '../components/dashboard/RiskGauge';
import PlatformBreakdown from '../components/dashboard/PlatformBreakdown';
import AlertsList from '../components/dashboard/AlertsList';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ParentDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/dashboard/parent');
      setData(res.data.data);
    } catch {
      // Use demo data if API is unavailable
      setData({
        threatsToday: 3, activeAlerts: 2, overallRiskLevel: 'moderate', protectedDevices: 4, safetyScore: 78, totalThreats: 47,
        weeklyTrends: [
          { day: 'Mon', threats: 5 }, { day: 'Tue', threats: 3 }, { day: 'Wed', threats: 8 },
          { day: 'Thu', threats: 2 }, { day: 'Fri', threats: 6 }, { day: 'Sat', threats: 4 }, { day: 'Sun', threats: 3 },
        ],
        platformBreakdown: [
          { platform: 'WhatsApp', count: 12, avgScore: 45 }, { platform: 'Instagram', count: 8, avgScore: 62 },
          { platform: 'Discord', count: 5, avgScore: 38 }, { platform: 'Gmail', count: 3, avgScore: 25 },
        ],
        recentActivity: [
          { _id: '1', threatType: 'cyberbullying', severity: 'high', platform: 'instagram', message: 'Threatening messages detected', createdAt: new Date(Date.now() - 3600000).toISOString(), status: 'active' },
          { _id: '2', threatType: 'phishing', severity: 'moderate', platform: 'gmail', message: 'Suspicious link detected in email', createdAt: new Date(Date.now() - 7200000).toISOString(), status: 'active' },
          { _id: '3', threatType: 'grooming', severity: 'critical', platform: 'whatsapp', message: 'Grooming patterns identified', createdAt: new Date(Date.now() - 10800000).toISOString(), status: 'active' },
          { _id: '4', threatType: 'scam', severity: 'low', platform: 'discord', message: 'Potential scam message', createdAt: new Date(Date.now() - 14400000).toISOString(), status: 'resolved' },
          { _id: '5', threatType: 'harassment', severity: 'moderate', platform: 'telegram', message: 'Repeated harassing messages', createdAt: new Date(Date.now() - 18000000).toISOString(), status: 'active' },
        ],
      });
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchDashboard(); }, []);

  if (loading) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}>
        <Shield className="w-12 h-12 text-cyan-400" />
      </motion.div>
    </div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Parent Dashboard</h1>
          <p className="text-gray-400 text-sm">Real-time safety monitoring overview</p>
        </div>
        <button onClick={fetchDashboard} className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.06] text-gray-400 hover:text-white transition-colors">
          <RefreshCw className="w-4 h-4" /> Refresh
        </button>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Threats Today" value={data?.threatsToday || 0} change={-12} icon={AlertTriangle} color="amber" delay={0} />
        <StatCard title="Active Alerts" value={data?.activeAlerts || 0} change={5} icon={Bell} color="red" delay={0.1} />
        <StatCard title="Safety Score" value={data?.safetyScore || 85} icon={Shield} color="green" delay={0.2} />
        <StatCard title="Protected Devices" value={data?.protectedDevices || 0} icon={Smartphone} color="purple" delay={0.3} />
      </div>

      {/* Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ThreatChart data={data?.weeklyTrends || []} />
        </div>
        <RiskGauge score={data?.safetyScore || 85} />
      </div>

      {/* Bottom Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <PlatformBreakdown data={data?.platformBreakdown || []} />
        <div className="lg:col-span-2">
          <ActivityTimeline activities={data?.recentActivity || []} />
        </div>
      </div>

      {/* Alerts */}
      <AlertsList
        alerts={data?.recentActivity?.filter((a: any) => a.status === 'active') || []}
        onView={(id) => toast.success(`Viewing alert ${id}`)}
        onResolve={(id) => toast.success(`Alert ${id} resolved`)}
        onDismiss={(id) => toast.success(`Alert ${id} dismissed`)}
      />
    </motion.div>
  );
}
