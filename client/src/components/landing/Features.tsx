import { motion } from 'framer-motion';
import { Shield, Eye, AlertTriangle, MessageCircle, Lock, Smartphone, Brain, Bell, BookOpen, Camera, Mic, Zap } from 'lucide-react';

const features = [
  { icon: Shield, title: 'Cyberbullying Detection', desc: 'AI identifies harassment, threats, and hate speech in real-time across platforms.', color: 'cyan' },
  { icon: Eye, title: 'Grooming Detection', desc: 'Spots trust-building, secrecy requests, and manipulation patterns used by predators.', color: 'purple' },
  { icon: AlertTriangle, title: 'Phishing Protection', desc: 'Flags suspicious URLs, fake login pages, and credential harvesting attempts.', color: 'amber' },
  { icon: MessageCircle, title: 'Scam Detection', desc: 'Catches fake rewards, money requests, job scams, and investment fraud.', color: 'green' },
  { icon: Brain, title: 'Emotional Manipulation', desc: 'Detects guilt-tripping, isolation tactics, and psychological pressure patterns.', color: 'pink' },
  { icon: Lock, title: 'Blackmail Detection', desc: 'Identifies threats, extortion attempts, and coercive behavior immediately.', color: 'red' },
  { icon: Bell, title: 'Instant Parent Alerts', desc: 'SMS, email, and push notifications sent immediately when threats are detected.', color: 'orange' },
  { icon: Smartphone, title: 'Chrome Extension', desc: 'Monitor WhatsApp, Instagram, Discord, and 5 more platforms in real-time.', color: 'blue' },
  { icon: Camera, title: 'Screenshot Analysis', desc: 'Upload screenshots and let AI analyze them for threats and harmful content.', color: 'teal' },
  { icon: Mic, title: 'Voice Analysis', desc: 'Analyze voice messages to detect threats, manipulation, and harassment.', color: 'indigo' },
  { icon: BookOpen, title: 'Safety Learning Hub', desc: 'Gamified lessons and quizzes to teach children about online safety.', color: 'emerald' },
  { icon: Zap, title: 'Emergency SOS', desc: 'One-click emergency button to instantly notify parents and guardians.', color: 'rose' },
];

const colorClasses: Record<string, string> = {
  cyan: 'from-cyan-500/20 to-cyan-500/0 text-cyan-400 border-cyan-500/10 group-hover:border-cyan-500/30 group-hover:shadow-cyan-500/10',
  purple: 'from-purple-500/20 to-purple-500/0 text-purple-400 border-purple-500/10 group-hover:border-purple-500/30 group-hover:shadow-purple-500/10',
  amber: 'from-amber-500/20 to-amber-500/0 text-amber-400 border-amber-500/10 group-hover:border-amber-500/30 group-hover:shadow-amber-500/10',
  green: 'from-emerald-500/20 to-emerald-500/0 text-emerald-400 border-emerald-500/10 group-hover:border-emerald-500/30 group-hover:shadow-emerald-500/10',
  pink: 'from-pink-500/20 to-pink-500/0 text-pink-400 border-pink-500/10 group-hover:border-pink-500/30 group-hover:shadow-pink-500/10',
  red: 'from-red-500/20 to-red-500/0 text-red-400 border-red-500/10 group-hover:border-red-500/30 group-hover:shadow-red-500/10',
  orange: 'from-orange-500/20 to-orange-500/0 text-orange-400 border-orange-500/10 group-hover:border-orange-500/30 group-hover:shadow-orange-500/10',
  blue: 'from-blue-500/20 to-blue-500/0 text-blue-400 border-blue-500/10 group-hover:border-blue-500/30 group-hover:shadow-blue-500/10',
  teal: 'from-teal-500/20 to-teal-500/0 text-teal-400 border-teal-500/10 group-hover:border-teal-500/30 group-hover:shadow-teal-500/10',
  indigo: 'from-indigo-500/20 to-indigo-500/0 text-indigo-400 border-indigo-500/10 group-hover:border-indigo-500/30 group-hover:shadow-indigo-500/10',
  emerald: 'from-emerald-500/20 to-emerald-500/0 text-emerald-400 border-emerald-500/10 group-hover:border-emerald-500/30 group-hover:shadow-emerald-500/10',
  rose: 'from-rose-500/20 to-rose-500/0 text-rose-400 border-rose-500/10 group-hover:border-rose-500/30 group-hover:shadow-rose-500/10',
};

export default function Features() {
  return (
    <section id="features" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="text-center mb-16">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm font-medium mb-4">
            <Shield className="w-4 h-4" /> Comprehensive Protection
          </span>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Everything You Need to Keep Children Safe</h2>
          <p className="text-gray-400 max-w-2xl mx-auto">12 powerful AI-driven features working together to create an impenetrable safety shield around your family.</p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {features.map((f, i) => {
            const cc = colorClasses[f.color] || colorClasses.cyan;
            return (
              <motion.div key={f.title} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.05 }}
                className={`group p-5 rounded-2xl bg-gradient-to-b ${cc} border backdrop-blur-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1 cursor-default`}>
                <div className={`w-11 h-11 rounded-xl bg-gradient-to-b ${cc.split(' ')[0]} ${cc.split(' ')[1]} flex items-center justify-center mb-4`}>
                  <f.icon className="w-5 h-5" />
                </div>
                <h3 className="text-white font-semibold mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
