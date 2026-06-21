import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Shield, ShieldAlert, BookOpen, Bot, Zap, Bug, Globe, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function ChildDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/threats/stats');
        setStats(res.data.data);
      } catch (err) {
        console.error('Failed to load child dashboard stats', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const simulateThreat = async (type: string) => {
    const loadingToast = toast.loading(`Simulating ${type.replace('_', ' ')}...`);
    try {
      await api.post('/threats/simulate', { type });
      toast.success('Simulation complete! Alert sent to parent.', { id: loadingToast });
      // Refresh stats
      const res = await api.get('/threats/stats');
      setStats(res.data.data);
    } catch (err) {
      toast.error('Simulation failed', { id: loadingToast });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const score = stats?.totalThreats > 0 ? Math.max(0, 100 - stats.totalThreats * 10) : 100;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2">My Security Hub</h1>
        <p className="text-gray-400">Keep track of your online safety score and learn to stay secure.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Security Score */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="col-span-1 bg-[#0c1020]/80 border border-white/5 rounded-2xl p-6 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-cyan-500/20 rounded-lg">
              <Shield className="w-5 h-5 text-cyan-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">Security Score</h2>
          </div>
          <div className="flex flex-col items-center justify-center py-6">
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                <circle cx="64" cy="64" r="56" fill="none" stroke="currentColor" strokeWidth="8" className="text-white/[0.05]" />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray="351.858"
                  strokeDashoffset={351.858 * (1 - score / 100)}
                  className="text-cyan-400 transition-all duration-1000 ease-out"
                />
              </svg>
              <span className="text-4xl font-bold text-white">{score}</span>
            </div>
            <p className="text-sm text-gray-400 mt-4">Out of 100</p>
          </div>
        </motion.div>

        {/* Safe Browsing Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="col-span-1 md:col-span-2 bg-[#0c1020]/80 border border-white/5 rounded-2xl p-6 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 bg-purple-500/20 rounded-lg">
              <BookOpen className="w-5 h-5 text-purple-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">Safe Browsing Tips</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-white/[0.02] border border-white/[0.05] rounded-xl hover:bg-white/[0.04] transition-colors">
              <ShieldAlert className="w-6 h-6 text-yellow-400 mb-3" />
              <h3 className="font-semibold text-white mb-2">Think Before You Click</h3>
              <p className="text-sm text-gray-400">Suspicious links from unknown senders might lead to phishing sites designed to steal your passwords.</p>
            </div>
            <div className="p-4 bg-white/[0.02] border border-white/[0.05] rounded-xl hover:bg-white/[0.04] transition-colors">
              <Bot className="w-6 h-6 text-blue-400 mb-3" />
              <h3 className="font-semibold text-white mb-2">Keep Personal Info Private</h3>
              <p className="text-sm text-gray-400">Never share your home address, school, or phone number with people you don't know in real life.</p>
            </div>
          </div>
        </motion.div>

        {/* Hacker Simulation Panel */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="col-span-1 md:col-span-3 bg-red-900/10 border border-red-500/20 rounded-2xl p-6 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-red-500/20 rounded-lg">
              <Zap className="w-5 h-5 text-red-400" />
            </div>
            <h2 className="text-lg font-semibold text-white">Hacker Simulation (Demo Mode)</h2>
          </div>
          <p className="text-sm text-gray-400 mb-6">Use these buttons to simulate what happens when NetAegis Junior detects a real cyber threat.</p>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => simulateThreat('phishing')}
              className="flex flex-col items-center p-4 bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 rounded-xl transition-all group"
            >
              <AlertTriangle className="w-8 h-8 text-red-400 mb-2 group-hover:scale-110 transition-transform" />
              <span className="font-medium text-white">Simulate Phishing</span>
              <span className="text-xs text-gray-400 mt-1">Triggers a fake login alert</span>
            </button>
            
            <button
              onClick={() => simulateThreat('malware')}
              className="flex flex-col items-center p-4 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 rounded-xl transition-all group"
            >
              <Bug className="w-8 h-8 text-orange-400 mb-2 group-hover:scale-110 transition-transform" />
              <span className="font-medium text-white">Simulate Malware</span>
              <span className="text-xs text-gray-400 mt-1">Triggers an unsafe download alert</span>
            </button>

            <button
              onClick={() => simulateThreat('unsafe_website')}
              className="flex flex-col items-center p-4 bg-yellow-500/10 hover:bg-yellow-500/20 border border-yellow-500/30 rounded-xl transition-all group"
            >
              <Globe className="w-8 h-8 text-yellow-400 mb-2 group-hover:scale-110 transition-transform" />
              <span className="font-medium text-white">Simulate Unsafe Site</span>
              <span className="text-xs text-gray-400 mt-1">Triggers a malicious domain alert</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
