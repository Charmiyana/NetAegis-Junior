import { motion } from 'framer-motion';
import { Shield, ArrowRight, Play, Users, Zap, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20">
      {/* Animated background */}
      <div className="absolute inset-0 bg-[#050810]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(0,212,255,0.08)_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,_rgba(124,58,237,0.08)_0%,transparent_60%)]" />
        {/* Grid pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg%20width%3D%2260%22%20height%3D%2260%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cpath%20d%3D%22M60%200H0v60%22%20fill%3D%22none%22%20stroke%3D%22rgba(255%2C255%2C255%2C0.03)%22%20stroke-width%3D%221%22%2F%3E%3C%2Fsvg%3E')] opacity-60" />
        {/* Floating orbs */}
        {[...Array(5)].map((_, i) => (
          <motion.div key={i}
            animate={{ y: [0, -30, 0], x: [0, 15, 0], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 6 + i * 2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.5 }}
            className="absolute rounded-full blur-3xl"
            style={{
              width: 100 + i * 60, height: 100 + i * 60,
              background: i % 2 === 0 ? 'rgba(0,212,255,0.06)' : 'rgba(124,58,237,0.06)',
              left: `${10 + i * 18}%`, top: `${20 + i * 12}%`,
            }}
          />
        ))}
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Badge */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm font-medium mb-8">
          <Zap className="w-4 h-4" />
          AI-Powered Child Safety Platform
        </motion.div>

        {/* Main heading */}
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white leading-tight mb-6">
          Protect Your Children{' '}
          <br className="hidden sm:block" />
          <span className="bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent">
            in the Digital World
          </span>
        </motion.h1>

        {/* Subtitle */}
        <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}
          className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          NetAegis Junior uses advanced artificial intelligence to detect cyberbullying, grooming, phishing, and other online threats
          <span className="text-cyan-400 font-medium"> before harm occurs</span>.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
          <Link to="/register"
            className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-2xl hover:shadow-2xl hover:shadow-cyan-500/25 transition-all hover:-translate-y-1 text-lg">
            Get Started Free
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <button className="group flex items-center gap-2 px-8 py-4 border border-white/10 text-gray-300 font-medium rounded-2xl hover:bg-white/5 transition-all text-lg">
            <Play className="w-5 h-5 text-cyan-400" />
            Watch Demo
          </button>
        </motion.div>

        {/* Stats */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.4 }}
          className="flex flex-wrap items-center justify-center gap-8 sm:gap-16">
          {[
            { icon: Users, value: '10K+', label: 'Families Protected' },
            { icon: Eye, value: '99.9%', label: 'Detection Rate' },
            { icon: Shield, value: '24/7', label: 'Real-time Monitoring' },
          ].map((stat, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-cyan-500/10">
                <stat.icon className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="text-left">
                <p className="text-2xl font-bold text-white">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Dashboard Preview */}
        <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.6 }}
          className="mt-20 relative">
          <div className="absolute inset-0 bg-gradient-to-t from-[#050810] via-transparent to-transparent z-10 pointer-events-none" />
          <div className="rounded-2xl border border-white/[0.08] bg-[#0c1020]/60 backdrop-blur-sm p-4 shadow-2xl shadow-cyan-500/5">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-3 h-3 rounded-full bg-red-500/80" />
              <div className="w-3 h-3 rounded-full bg-amber-500/80" />
              <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="text-xs text-gray-500 ml-2">NetAegis Junior Dashboard</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
              {[
                { label: 'Threats Today', value: '3', color: 'cyan', styles: { bg: 'bg-cyan-500/5', border: 'border-cyan-500/10', text: 'text-cyan-400' } },
                { label: 'Active Alerts', value: '2', color: 'amber', styles: { bg: 'bg-amber-500/5', border: 'border-amber-500/10', text: 'text-amber-400' } },
                { label: 'Safety Score', value: '87', color: 'emerald', styles: { bg: 'bg-emerald-500/5', border: 'border-emerald-500/10', text: 'text-emerald-400' } },
                { label: 'Protected', value: '4', color: 'purple', styles: { bg: 'bg-purple-500/5', border: 'border-purple-500/10', text: 'text-purple-400' } },
              ].map((card, i) => (
                <div key={i} className={`p-4 rounded-xl ${card.styles.bg} border ${card.styles.border}`}>
                  <p className="text-xs text-gray-500">{card.label}</p>
                  <p className={`text-2xl font-bold ${card.styles.text} mt-1`}>{card.value}</p>
                </div>
              ))}
            </div>
            <div className="h-32 rounded-xl bg-white/[0.02] border border-white/[0.04] flex items-center justify-center">
              <p className="text-gray-600 text-sm">📊 Live Threat Analytics Dashboard</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
