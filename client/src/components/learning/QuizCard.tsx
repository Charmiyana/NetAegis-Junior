import { motion } from 'framer-motion';

interface QuizCardProps { question: string; options: string[]; selectedAnswer: number | null; onSelect: (index: number) => void; questionIndex: number; total: number; }

export default function QuizCard({ question, options, selectedAnswer, onSelect, questionIndex, total }: QuizCardProps) {
  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="p-6 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06]">
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-500">Question {questionIndex + 1} of {total}</span>
        <div className="w-32 h-2 rounded-full bg-white/[0.06]">
          <div className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-500 transition-all" style={{ width: `${((questionIndex + 1) / total) * 100}%` }} />
        </div>
      </div>
      <h3 className="text-lg font-semibold text-white mb-6">{question}</h3>
      <div className="space-y-3">
        {options.map((option, i) => (
          <motion.button key={i} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} onClick={() => onSelect(i)}
            className={`w-full text-left p-4 rounded-xl border transition-all ${
              selectedAnswer === i
                ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                : 'bg-white/[0.02] border-white/[0.06] text-gray-300 hover:border-white/10 hover:bg-white/[0.04]'
            }`}>
            <div className="flex items-center gap-3">
              <div className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold ${
                selectedAnswer === i ? 'border-cyan-400 bg-cyan-500/20 text-cyan-400' : 'border-gray-600 text-gray-500'
              }`}>{String.fromCharCode(65 + i)}</div>
              <span className="text-sm">{option}</span>
            </div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}
