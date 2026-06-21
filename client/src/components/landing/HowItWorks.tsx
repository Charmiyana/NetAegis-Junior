import { motion } from 'framer-motion';
import { Download, Brain, AlertTriangle, Bell } from 'lucide-react';

const steps = [
  { icon: Download, title: 'Install Extension', desc: 'Add NetAegis Junior Guardian to Chrome in one click. It works silently in the background.', color: 'cyan' },
  { icon: Brain, title: 'AI Monitors', desc: 'Our AI continuously analyzes messages across WhatsApp, Instagram, Discord, and more.', color: 'purple' },
  { icon: AlertTriangle, title: 'Threats Detected', desc: 'Cyberbullying, grooming, phishing, and scams are identified with 99.9% accuracy.', color: 'amber' },
  { icon: Bell, title: 'Alerts Sent', desc: 'Parents receive instant SMS, email, and push alerts with AI explanations and advice.', color: 'green' },
];

const colorMap: Record<string, { bg: string; border: string; text: string; bgFull: string; borderFull: string }> = {
  cyan: { bg: 'bg-cyan-500/10', border: 'border-cyan-500/20', text: 'text-cyan-400', bgFull: 'bg-cyan-500/20', borderFull: 'border-cyan-500/30' },
  purple: { bg: 'bg-purple-500/10', border: 'border-purple-500/20', text: 'text-purple-400', bgFull: 'bg-purple-500/20', borderFull: 'border-purple-500/30' },
  amber: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400', bgFull: 'bg-amber-500/20', borderFull: 'border-amber-500/30' },
  green: { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400', bgFull: 'bg-emerald-500/20', borderFull: 'border-emerald-500/30' },
};

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/[0.02] to-transparent" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">How NetAegis Junior Works</h2>
          <p className="text-gray-400 max-w-xl mx-auto">Four simple steps to protect your family from online threats.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
          {/* Connecting line */}
          <div className="hidden md:block absolute top-16 left-[12%] right-[12%] h-0.5 bg-gradient-to-r from-cyan-500/30 via-purple-500/30 to-emerald-500/30" />
          {steps.map((step, i) => {
            const cc = colorMap[step.color] || colorMap.cyan;
            return (
              <motion.div key={step.title} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.15 }} className="relative text-center">
                <div className="relative inline-flex mb-6">
                  <div className={`w-16 h-16 rounded-2xl ${cc.bg} border ${cc.border} flex items-center justify-center relative z-10`}>
                    <step.icon className={`w-7 h-7 ${cc.text}`} />
                  </div>
                  <div className={`absolute -top-2 -right-2 w-7 h-7 rounded-full ${cc.bgFull} border ${cc.borderFull} flex items-center justify-center text-xs font-bold ${cc.text} z-20`}>
                    {i + 1}
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{step.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{step.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
