import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, MessageCircle } from 'lucide-react';
import { useState } from 'react';
import Navbar from '../components/common/Navbar';
import Footer from '../components/common/Footer';
import toast from 'react-hot-toast';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const handleSubmit = (e: React.FormEvent) => { e.preventDefault(); toast.success('Message sent! We\'ll get back to you soon.'); setForm({ name: '', email: '', subject: '', message: '' }); };

  return (
    <div className="min-h-screen bg-[#050810]">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-16">
          <h1 className="text-4xl font-bold text-white mb-4">Get in Touch</h1>
          <p className="text-gray-400 max-w-xl mx-auto">Have questions? We'd love to hear from you.</p>
        </motion.div>
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Contact Info */}
          <div className="space-y-6">
            {[{ icon: Mail, label: 'Email', value: 'support@netaegisjunior.com' },
              { icon: Phone, label: 'Phone', value: '+1 (555) 123-4567' },
              { icon: MapPin, label: 'Location', value: 'San Francisco, CA' }].map(item => (
              <div key={item.label} className="flex items-center gap-4 p-4 rounded-xl bg-[#0c1020]/80 border border-white/[0.06]">
                <div className="p-3 rounded-lg bg-cyan-500/10"><item.icon className="w-5 h-5 text-cyan-400" /></div>
                <div><p className="text-xs text-gray-500">{item.label}</p><p className="text-white font-medium">{item.value}</p></div>
              </div>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-2 p-8 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06] space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div><label className="text-sm text-gray-300 mb-1.5 block">Name</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30" placeholder="Your name" /></div>
              <div><label className="text-sm text-gray-300 mb-1.5 block">Email</label>
                <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30" placeholder="you@example.com" /></div>
            </div>
            <div><label className="text-sm text-gray-300 mb-1.5 block">Subject</label>
              <input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30" placeholder="How can we help?" /></div>
            <div><label className="text-sm text-gray-300 mb-1.5 block">Message</label>
              <textarea value={form.message} onChange={e => setForm({...form, message: e.target.value})} rows={5} className="w-full px-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30 resize-none" placeholder="Your message..." /></div>
            <button type="submit" className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-cyan-500/25 transition-all">
              <Send className="w-5 h-5" /> Send Message
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
}
