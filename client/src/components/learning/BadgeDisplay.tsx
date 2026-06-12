import { motion } from 'framer-motion';
import { Lock } from 'lucide-react';

interface Badge { id: string; name: string; description: string; icon: string; earned: boolean; }

export default function BadgeDisplay({ badges }: { badges: Badge[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
      {badges.map((badge, i) => (
        <motion.div key={badge.id} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }}
          className={`relative p-4 rounded-2xl border text-center transition-all ${
            badge.earned ? 'bg-gradient-to-b from-cyan-500/10 to-purple-500/5 border-cyan-500/20 hover:border-cyan-500/40' : 'bg-white/[0.02] border-white/[0.04] opacity-50'
          }`}>
          {!badge.earned && <Lock className="absolute top-2 right-2 w-3 h-3 text-gray-600" />}
          <div className="text-3xl mb-2">{badge.icon}</div>
          <h4 className={`text-xs font-semibold mb-0.5 ${badge.earned ? 'text-white' : 'text-gray-500'}`}>{badge.name}</h4>
          <p className="text-[10px] text-gray-500 leading-tight">{badge.description}</p>
        </motion.div>
      ))}
    </div>
  );
}
