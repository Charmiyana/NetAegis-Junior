import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BookOpen, Trophy, Award } from 'lucide-react';
import LessonCard from '../components/learning/LessonCard';
import BadgeDisplay from '../components/learning/BadgeDisplay';
import api from '../services/api';

const defaultLessons = [
  { id: '1', title: 'What is Cyberbullying?', category: 'awareness', duration: '10 min', difficulty: 'beginner', icon: 'shield-alert' },
  { id: '2', title: 'Recognizing Online Grooming', category: 'safety', duration: '15 min', difficulty: 'intermediate', icon: 'eye' },
  { id: '3', title: 'Phishing & Scam Detection', category: 'security', duration: '12 min', difficulty: 'beginner', icon: 'fish' },
  { id: '4', title: 'Password Security', category: 'security', duration: '8 min', difficulty: 'beginner', icon: 'lock' },
  { id: '5', title: 'Social Media Safety', category: 'privacy', duration: '15 min', difficulty: 'beginner', icon: 'users' },
  { id: '6', title: 'Dealing with Strangers Online', category: 'safety', duration: '10 min', difficulty: 'beginner', icon: 'user-x' },
  { id: '7', title: 'Digital Wellness', category: 'wellness', duration: '10 min', difficulty: 'beginner', icon: 'heart' },
  { id: '8', title: 'Reporting & Getting Help', category: 'action', duration: '8 min', difficulty: 'beginner', icon: 'life-buoy' },
];

const defaultBadges = [
  { id: 'cyber_rookie', name: 'Cyber Rookie', description: 'Complete your first quiz', icon: '🌟', earned: false },
  { id: 'safety_scholar', name: 'Safety Scholar', description: 'Score 80%+ on easy quiz', icon: '📚', earned: false },
  { id: 'threat_hunter', name: 'Threat Hunter', description: 'Score 80%+ on medium quiz', icon: '🔍', earned: false },
  { id: 'cyber_guardian', name: 'Cyber Guardian', description: 'Score 80%+ on hard quiz', icon: '🛡️', earned: false },
  { id: 'perfect_score', name: 'Perfect Score', description: 'Get 100% on any quiz', icon: '💎', earned: false },
  { id: 'quiz_master', name: 'Quiz Master', description: 'Complete 5 quizzes', icon: '🏆', earned: false },
];

export default function LearningHub() {
  const [lessons, setLessons] = useState(defaultLessons);
  const [badges, setBadges] = useState(defaultBadges);

  useEffect(() => {
    api.get('/learning/lessons').then(r => setLessons(r.data.data)).catch(() => {});
    api.get('/learning/badges').then(r => setBadges(r.data.data)).catch(() => {});
  }, []);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      {/* Header */}
      <div className="p-8 rounded-2xl bg-gradient-to-r from-cyan-500/10 via-purple-500/5 to-transparent border border-cyan-500/10">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 rounded-xl bg-cyan-500/20"><BookOpen className="w-6 h-6 text-cyan-400" /></div>
          <div><h1 className="text-2xl font-bold text-white">Safety Learning Hub</h1><p className="text-gray-400 text-sm">Master online safety through interactive lessons</p></div>
        </div>
        <div className="flex gap-6 mt-4">
          <div className="text-center"><p className="text-2xl font-bold text-cyan-400">{lessons.length}</p><p className="text-xs text-gray-500">Lessons</p></div>
          <div className="text-center"><p className="text-2xl font-bold text-purple-400">{badges.filter(b => b.earned).length}</p><p className="text-xs text-gray-500">Badges Earned</p></div>
          <div className="text-center"><p className="text-2xl font-bold text-emerald-400">3</p><p className="text-xs text-gray-500">Difficulty Levels</p></div>
        </div>
      </div>

      {/* Badges */}
      <div>
        <div className="flex items-center gap-2 mb-4"><Award className="w-5 h-5 text-amber-400" /><h2 className="text-lg font-semibold text-white">Achievement Badges</h2></div>
        <BadgeDisplay badges={badges} />
      </div>

      {/* Lessons */}
      <div>
        <div className="flex items-center gap-2 mb-4"><BookOpen className="w-5 h-5 text-cyan-400" /><h2 className="text-lg font-semibold text-white">Lessons</h2></div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {lessons.map(l => <LessonCard key={l.id} {...l} />)}
        </div>
      </div>
    </motion.div>
  );
}
