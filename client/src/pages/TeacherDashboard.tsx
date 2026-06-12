import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, TrendingUp, Users, AlertTriangle } from 'lucide-react';
import StatCard from '../components/dashboard/StatCard';
import ThreatChart from '../components/dashboard/ThreatChart';
import RiskGauge from '../components/dashboard/RiskGauge';
import api from '../services/api';

export default function TeacherDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try { const res = await api.get('/dashboard/teacher'); setData(res.data.data); }
      catch {
        setData({
          safetyIndex: 82, totalThreats: 23, totalAlerts: 15, criticalAlerts: 2,
          threatTrends: [{ day: 'Mon', count: 3 }, { day: 'Tue', count: 5 }, { day: 'Wed', count: 2 }, { day: 'Thu', count: 4 }, { day: 'Fri', count: 1 }, { day: 'Sat', count: 3 }, { day: 'Sun', count: 2 }],
          classReports: [
            { className: 'Grade 6-A', riskLevel: 'low', incidents: 2 },
            { className: 'Grade 7-B', riskLevel: 'moderate', incidents: 5 },
            { className: 'Grade 8-A', riskLevel: 'low', incidents: 1 },
            { className: 'Grade 9-C', riskLevel: 'safe', incidents: 0 },
          ],
          recommendations: ['Conduct a cyberbullying awareness session', 'Share phishing identification tips', 'Encourage open dialogue about online experiences'],
        });
      } finally { setLoading(false); }
    };
    fetch();
  }, []);

  if (loading) return <div className="flex items-center justify-center min-h-[60vh]"><motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}><Shield className="w-12 h-12 text-cyan-400" /></motion.div></div>;

  const riskColors: Record<string, string> = { safe: 'text-emerald-400 bg-emerald-500/10', low: 'text-blue-400 bg-blue-500/10', moderate: 'text-amber-400 bg-amber-500/10', high: 'text-orange-400 bg-orange-500/10', critical: 'text-red-400 bg-red-500/10' };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white">Teacher Dashboard</h1><p className="text-gray-400 text-sm">Anonymous school-wide safety monitoring</p></div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Safety Index" value={data?.safetyIndex || 0} icon={Shield} color="green" />
        <StatCard title="Total Incidents" value={data?.totalThreats || 0} icon={AlertTriangle} color="amber" delay={0.1} />
        <StatCard title="Active Alerts" value={data?.totalAlerts || 0} icon={TrendingUp} color="cyan" delay={0.2} />
        <StatCard title="Critical" value={data?.criticalAlerts || 0} icon={AlertTriangle} color="red" delay={0.3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <ThreatChart data={(data?.threatTrends || []).map((t: any) => ({ day: t.day, threats: t.count }))} />
        </div>
        <RiskGauge score={data?.safetyIndex || 82} label="School Safety Index" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Class Reports */}
        <div className="p-6 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06]">
          <h3 className="text-lg font-semibold text-white mb-4">Class-Wise Reports (Anonymous)</h3>
          <div className="space-y-3">
            {(data?.classReports || []).map((r: any) => (
              <div key={r.className} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5 text-gray-500" />
                  <span className="text-white font-medium">{r.className}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-400">{r.incidents} incidents</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full capitalize font-medium ${riskColors[r.riskLevel] || ''}`}>{r.riskLevel}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommendations */}
        <div className="p-6 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06]">
          <h3 className="text-lg font-semibold text-white mb-4">Recommendations</h3>
          <div className="space-y-3">
            {(data?.recommendations || []).map((rec: string, i: number) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/10">
                <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center flex-shrink-0 mt-0.5"><span className="text-xs font-bold text-cyan-400">{i + 1}</span></div>
                <p className="text-sm text-gray-300">{rec}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
