import { motion } from 'framer-motion';
import { Shield, Lock, Eye, Server, CheckCircle } from 'lucide-react';

const securityFeatures = [
  { icon: Lock, title: 'End-to-End Encryption', desc: 'All data is encrypted in transit and at rest using AES-256.' },
  { icon: Eye, title: 'Privacy First', desc: 'We never sell data. Minimal data collection with full GDPR compliance.' },
  { icon: Shield, title: 'SOC 2 Compliant', desc: 'Enterprise-grade security controls and regular third-party audits.' },
  { icon: Server, title: 'Secure Infrastructure', desc: 'Hosted on ISO 27001 certified cloud with 99.99% uptime.' },
];

export default function SecurityOverview() {
  return (
    <section id="security" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm font-medium mb-4">
              <Lock className="w-4 h-4" /> Security & Privacy
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Your Family's Data is Sacred</h2>
            <p className="text-gray-400 mb-8 leading-relaxed">We built NetAegis Junior with security-first architecture. Your children's data never leaves our encrypted infrastructure, and we never sell or share personal information with third parties.</p>
            <div className="space-y-4">
              {securityFeatures.map((f, i) => (
                <motion.div key={f.title} initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }} transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/[0.04] hover:border-emerald-500/20 transition-colors">
                  <div className="p-2 rounded-lg bg-emerald-500/10 flex-shrink-0">
                    <f.icon className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">{f.title}</h3>
                    <p className="text-sm text-gray-400">{f.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
            className="relative">
            <div className="p-8 rounded-2xl bg-[#0c1020]/80 border border-emerald-500/10 backdrop-blur-sm">
              <div className="text-center mb-8">
                <div className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 flex items-center justify-center mb-4">
                  <Shield className="w-10 h-10 text-emerald-400" />
                </div>
                <h3 className="text-xl font-bold text-white">Security Certifications</h3>
              </div>
              <div className="space-y-3">
                {['GDPR Compliant', 'COPPA Compliant', 'SOC 2 Type II', 'ISO 27001', 'HIPAA Ready', 'Zero Data Selling Policy'].map((cert) => (
                  <div key={cert} className="flex items-center gap-3 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10">
                    <CheckCircle className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                    <span className="text-sm text-gray-300 font-medium">{cert}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
