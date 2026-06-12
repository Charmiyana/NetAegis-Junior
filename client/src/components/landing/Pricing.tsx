import { motion } from 'framer-motion';
import { Check, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

const plans = [
  {
    name: 'Free', price: '$0', period: 'forever', desc: 'Basic protection for one child',
    features: ['1 Child Profile', 'Email Alerts Only', 'Basic Threat Detection', 'Safety Learning Hub', '5 Text Analyses/day', 'Community Support'],
    cta: 'Start Free', highlighted: false,
  },
  {
    name: 'Pro', price: '$9.99', period: '/month', desc: 'Complete protection for your family',
    features: ['Up to 5 Children', 'SMS + Email + Push Alerts', 'Advanced AI Detection', 'Chrome Extension', 'Unlimited Analyses', 'Screenshot & Voice Analysis', 'Priority Support', 'Export Reports'],
    cta: 'Start Pro Trial', highlighted: true,
  },
  {
    name: 'Enterprise', price: 'Custom', period: 'contact us', desc: 'School-wide deployment & API access',
    features: ['Unlimited Children', 'All Alert Channels', 'Teacher Dashboard', 'Anonymous Monitoring', 'Custom Integrations', 'API Access', 'Dedicated Account Manager', 'SLA Guarantee', 'On-premise Option'],
    cta: 'Contact Sales', highlighted: false,
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="py-24 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">Simple, Transparent Pricing</h2>
          <p className="text-gray-400 max-w-xl mx-auto">Choose the plan that fits your family. No hidden fees.</p>
        </motion.div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {plans.map((plan, i) => (
            <motion.div key={plan.name} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className={`relative p-8 rounded-2xl border transition-all duration-300 hover:-translate-y-2 ${
                plan.highlighted
                  ? 'bg-gradient-to-b from-cyan-500/10 to-purple-500/5 border-cyan-500/30 shadow-xl shadow-cyan-500/10'
                  : 'bg-[#0c1020]/80 border-white/[0.06] hover:border-white/10'
              }`}>
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full text-xs font-semibold text-white flex items-center gap-1">
                  <Star className="w-3 h-3" /> MOST POPULAR
                </div>
              )}
              <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
              <p className="text-sm text-gray-400 mb-4">{plan.desc}</p>
              <div className="mb-6">
                <span className="text-4xl font-black text-white">{plan.price}</span>
                <span className="text-gray-500 ml-1">{plan.period}</span>
              </div>
              <Link to="/register"
                className={`block text-center py-3 px-6 rounded-xl font-semibold transition-all ${
                  plan.highlighted
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white hover:shadow-lg hover:shadow-cyan-500/25 hover:-translate-y-0.5'
                    : 'bg-white/5 text-white border border-white/10 hover:bg-white/10'
                }`}>
                {plan.cta}
              </Link>
              <div className="mt-8 space-y-3">
                {plan.features.map((f) => (
                  <div key={f} className="flex items-center gap-3">
                    <Check className={`w-4 h-4 flex-shrink-0 ${plan.highlighted ? 'text-cyan-400' : 'text-gray-500'}`} />
                    <span className="text-sm text-gray-300">{f}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
