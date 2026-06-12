import { motion } from 'framer-motion';
import { Clock, BookOpen, ChevronRight } from 'lucide-react';

interface LessonCardProps { id: string; title: string; category: string; duration: string; difficulty: string; progress?: number; onClick?: () => void; }

export default function LessonCard({ title, category, duration, difficulty, progress = 0, onClick }: LessonCardProps) {
  return (
    <motion.div whileHover={{ y: -4 }} onClick={onClick}
      className="p-5 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06] hover:border-cyan-500/20 transition-all cursor-pointer group">
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg bg-cyan-500/10"><BookOpen className="w-5 h-5 text-cyan-400" /></div>
        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${difficulty === 'beginner' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'}`}>{difficulty}</span>
      </div>
      <h3 className="text-white font-semibold mb-1 group-hover:text-cyan-400 transition-colors">{title}</h3>
      <p className="text-xs text-gray-500 capitalize mb-3">{category}</p>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-gray-500"><Clock className="w-3 h-3" />{duration}</div>
        {progress > 0 && (
          <div className="flex items-center gap-2">
            <div className="w-16 h-1.5 rounded-full bg-white/[0.06]"><div className="h-full rounded-full bg-cyan-500" style={{ width: `${progress}%` }} /></div>
            <span className="text-xs text-cyan-400">{progress}%</span>
          </div>
        )}
        <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-cyan-400 transition-colors" />
      </div>
    </motion.div>
  );
}
