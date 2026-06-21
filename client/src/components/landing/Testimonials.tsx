import { motion } from 'framer-motion';
import { Star, Quote } from 'lucide-react';

const testimonials = [
  { name: 'Sarah Mitchell', role: 'Parent of 2', quote: 'NetAegis Junior detected a grooming attempt on my daughter\'s Instagram before it escalated. The instant alert gave me time to act. This platform is a lifesaver.', rating: 5, avatar: 'SM' },
  { name: 'David Chen', role: 'School Principal', quote: 'We deployed NetAegis Junior across our school. The anonymous monitoring and teacher dashboard give us incredible insights into student safety without compromising privacy.', rating: 5, avatar: 'DC' },
  { name: 'Emily Rodriguez', role: 'Mother & Teacher', quote: 'The AI chatbot teaches my kids about online safety in a way they actually enjoy. The quizzes and badges keep them engaged while learning crucial skills.', rating: 5, avatar: 'ER' },
  { name: 'Michael Turner', role: 'Father of 3', quote: 'The Chrome extension caught a phishing link in my son\'s Discord messages. NetAegis Junior\'s threat detection is incredibly accurate and the alerts are immediate.', rating: 5, avatar: 'MT' },
];

export default function Testimonials() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-500/[0.02] to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Trusted by Families Worldwide</h2>
          <p className="text-gray-400 max-w-xl mx-auto">See what parents and educators are saying about NetAegis Junior.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {testimonials.map((t, i) => (
            <motion.div key={t.name} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="p-6 rounded-2xl bg-[#0c1020]/60 backdrop-blur-sm border border-white/[0.06] hover:border-white/10 transition-all group">
              <Quote className="w-8 h-8 text-cyan-500/20 mb-4" />
              <p className="text-gray-300 leading-relaxed mb-6 italic">"{t.quote}"</p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold">{t.avatar}</div>
                  <div>
                    <p className="text-white font-semibold text-sm">{t.name}</p>
                    <p className="text-gray-500 text-xs">{t.role}</p>
                  </div>
                </div>
                <div className="flex gap-0.5">
                  {[...Array(t.rating)].map((_, j) => <Star key={j} className="w-4 h-4 text-amber-400 fill-amber-400" />)}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
