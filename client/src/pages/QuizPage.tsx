import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, ArrowRight, RotateCcw, Star } from 'lucide-react';
import QuizCard from '../components/learning/QuizCard';
import api from '../services/api';
import toast from 'react-hot-toast';

const fallbackQuestions = [
  { id: 1, question: 'What should you do if a stranger asks for your address?', options: ['Share it politely', 'Never share it and tell an adult', 'Share only your street', 'Ignore it'], correct: 1 },
  { id: 2, question: 'What is a strong password?', options: ['Your birthday', 'Your pet name', 'Mix of letters, numbers, symbols', '123456'], correct: 2 },
  { id: 3, question: 'If someone is mean online, what should you do?', options: ['Be mean back', 'Tell a trusted adult', 'Delete your account', 'Ignore forever'], correct: 1 },
  { id: 4, question: 'Is it safe to click links from unknown senders?', options: ['Yes, always', 'Only on weekends', 'No, it could be dangerous', 'Only if interesting'], correct: 2 },
  { id: 5, question: 'What info should you NEVER share online?', options: ['Favorite color', 'Full name and address', 'Favorite movie', 'Your hobby'], correct: 1 },
];

export default function QuizPage() {
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);
  const [score, setScore] = useState(0);
  const [badges, setBadges] = useState<any[]>([]);

  const startQuiz = async (diff: string) => {
    setDifficulty(diff); setCurrent(0); setAnswers({}); setShowResults(false);
    try { const res = await api.get(`/learning/quiz?difficulty=${diff}`); setQuestions(res.data.data.questions); }
    catch { setQuestions(fallbackQuestions); }
  };

  const selectAnswer = (index: number) => { setAnswers(prev => ({ ...prev, [current]: index })); };

  const nextQuestion = () => { if (current < questions.length - 1) setCurrent(prev => prev + 1); };

  const submitQuiz = async () => {
    const ansArray = Object.entries(answers).map(([qIdx, ans]) => ({ questionId: questions[parseInt(qIdx)]?.id, answer: ans }));
    try {
      const res = await api.post('/learning/quiz/submit', { difficulty, answers: ansArray });
      setScore(res.data.data.score); setBadges(res.data.data.earnedBadges || []);
    } catch {
      const correct = Object.entries(answers).filter(([qIdx, ans]) => fallbackQuestions[parseInt(qIdx)]?.correct === ans).length;
      setScore(Math.round((correct / questions.length) * 100));
    }
    setShowResults(true); toast.success('Quiz submitted!');
  };

  if (!difficulty) return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><Trophy className="w-6 h-6 text-amber-400" /> Safety Quiz</h1><p className="text-gray-400 text-sm">Test your online safety knowledge</p></div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[{ level: 'easy', label: 'Beginner', color: 'emerald', desc: 'Basic online safety concepts' },
          { level: 'medium', label: 'Intermediate', color: 'amber', desc: 'More advanced threats and scenarios' },
          { level: 'hard', label: 'Expert', color: 'red', desc: 'Complex cybersecurity challenges' }].map(d => (
          <motion.button key={d.level} whileHover={{ y: -4 }} onClick={() => startQuiz(d.level)}
            className={`p-8 rounded-2xl bg-[#0c1020]/80 border border-${d.color}-500/20 hover:border-${d.color}-500/40 text-center transition-all`}>
            <div className={`w-16 h-16 mx-auto rounded-2xl bg-${d.color}-500/10 flex items-center justify-center mb-4`}>
              <Trophy className={`w-8 h-8 text-${d.color}-400`} />
            </div>
            <h3 className="text-xl font-bold text-white mb-1">{d.label}</h3>
            <p className="text-sm text-gray-400">{d.desc}</p>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );

  if (showResults) return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-lg mx-auto text-center py-12">
      <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center mb-6 ${score >= 80 ? 'bg-emerald-500/20' : score >= 50 ? 'bg-amber-500/20' : 'bg-red-500/20'}`}>
        <span className={`text-3xl font-bold ${score >= 80 ? 'text-emerald-400' : score >= 50 ? 'text-amber-400' : 'text-red-400'}`}>{score}%</span>
      </div>
      <h2 className="text-2xl font-bold text-white mb-2">{score >= 80 ? '🎉 Excellent!' : score >= 50 ? '👍 Good job!' : '📚 Keep learning!'}</h2>
      <p className="text-gray-400 mb-6">You scored {score}% on the {difficulty} quiz</p>
      {badges.length > 0 && (
        <div className="mb-6 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20">
          <p className="text-amber-400 font-medium flex items-center justify-center gap-2"><Star className="w-5 h-5" /> Badges Earned!</p>
          <div className="flex justify-center gap-2 mt-2">{badges.map((b: any, i: number) => <span key={i} className="text-2xl">{b?.icon || '🌟'}</span>)}</div>
        </div>
      )}
      <div className="flex justify-center gap-4">
        <button onClick={() => startQuiz(difficulty!)} className="flex items-center gap-2 px-6 py-3 border border-white/10 text-gray-300 rounded-xl hover:bg-white/5"><RotateCcw className="w-4 h-4" /> Retry</button>
        <button onClick={() => setDifficulty(null)} className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold">Choose Level</button>
      </div>
    </motion.div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-white capitalize">{difficulty} Quiz</h1>
        <span className="text-sm text-gray-400">{current + 1} / {questions.length}</span>
      </div>
      <AnimatePresence mode="wait">
        <QuizCard key={current} question={questions[current]?.question || ''} options={questions[current]?.options || []}
          selectedAnswer={answers[current] ?? null} onSelect={selectAnswer} questionIndex={current} total={questions.length} />
      </AnimatePresence>
      <div className="flex justify-between">
        <button onClick={() => setCurrent(Math.max(0, current - 1))} disabled={current === 0}
          className="px-6 py-2.5 border border-white/10 text-gray-300 rounded-xl hover:bg-white/5 disabled:opacity-30">Previous</button>
        {current < questions.length - 1 ? (
          <button onClick={nextQuestion} disabled={answers[current] === undefined}
            className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl font-semibold disabled:opacity-50">
            Next <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button onClick={submitQuiz} disabled={Object.keys(answers).length < questions.length}
            className="px-6 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-600 text-white rounded-xl font-semibold disabled:opacity-50">Submit Quiz</button>
        )}
      </div>
    </motion.div>
  );
}
