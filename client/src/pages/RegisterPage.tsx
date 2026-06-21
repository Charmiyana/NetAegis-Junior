import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Shield, Mail, Lock, User, Phone, Users, GraduationCap, Baby } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import toast from 'react-hot-toast';

const roles = [
  { value: 'parent', label: 'Parent / Guardian', icon: Users, desc: 'Monitor and protect your children' },
  { value: 'teacher', label: 'Teacher / Educator', icon: GraduationCap, desc: 'School safety monitoring' },
  { value: 'child', label: 'Child / Teen', icon: Baby, desc: 'Learn about online safety' },
];

export default function RegisterPage() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('parent');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [parentEmail, setParentEmail] = useState('');
  const [age, setAge] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) { toast.error('Please fill in all fields'); return; }
    setLoading(true);
    try { await register(name, email, password, role, role === 'child' ? parentEmail : undefined, role === 'child' ? parseInt(age) : undefined); toast.success('Account created!'); navigate('/dashboard'); }
    catch (err: any) { toast.error(err.response?.data?.error?.message || 'Registration failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-[#050810] flex items-center justify-center p-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-lg">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <Shield className="w-8 h-8 text-cyan-400" />
          <span className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">NetAegis Junior</span>
        </div>

        {/* Progress */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${step >= s ? 'bg-cyan-500 text-white' : 'bg-white/[0.06] text-gray-500'}`}>{s}</div>
              {s < 3 && <div className={`w-12 h-0.5 ${step > s ? 'bg-cyan-500' : 'bg-white/[0.06]'}`} />}
            </div>
          ))}
        </div>

        <div className="p-8 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06] backdrop-blur-sm">
          {step === 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-xl font-bold text-white mb-2">Choose your role</h2>
              <p className="text-gray-400 text-sm mb-6">Select how you'll use NetAegis Junior</p>
              <div className="space-y-3">
                {roles.map(r => (
                  <button key={r.value} onClick={() => setRole(r.value)}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border transition-all text-left ${role === r.value ? 'bg-cyan-500/10 border-cyan-500/30' : 'bg-white/[0.02] border-white/[0.06] hover:border-white/10'}`}>
                    <div className={`p-2 rounded-lg ${role === r.value ? 'bg-cyan-500/20' : 'bg-white/[0.04]'}`}>
                      <r.icon className={`w-5 h-5 ${role === r.value ? 'text-cyan-400' : 'text-gray-400'}`} />
                    </div>
                    <div>
                      <p className={`font-semibold ${role === r.value ? 'text-cyan-400' : 'text-white'}`}>{r.label}</p>
                      <p className="text-xs text-gray-500">{r.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
              <button onClick={() => setStep(2)} className="w-full mt-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-cyan-500/25 transition-all">Continue</button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-xl font-bold text-white mb-2">Your information</h2>
              <p className="text-gray-400 text-sm mb-6">Tell us about yourself</p>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-300 mb-1.5 block">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="John Doe"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-300 mb-1.5 block">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="john@example.com"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30" />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-300 mb-1.5 block">Phone (optional)</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                    <input type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+1234567890"
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30" />
                  </div>
                </div>
                {role === 'child' && (
                  <>
                    <div>
                      <label className="text-sm font-medium text-gray-300 mb-1.5 block">Parent's Email</label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                        <input type="email" value={parentEmail} onChange={e => setParentEmail(e.target.value)} placeholder="parent@example.com"
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30" />
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-300 mb-1.5 block">Your Age</label>
                      <div className="relative">
                        <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                        <input type="number" min="5" max="18" value={age} onChange={e => setAge(e.target.value)} placeholder="12"
                          className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30" />
                      </div>
                    </div>
                  </>
                )}
              </div>
              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(1)} className="flex-1 py-3 border border-white/10 text-gray-300 font-medium rounded-xl hover:bg-white/5">Back</button>
                <button onClick={() => { 
                  if (!name || !email) { toast.error('Name and email required'); return; }
                  if (role === 'child' && (!parentEmail || !age)) { toast.error("Parent's email and your age are required"); return; }
                  setStep(3); 
                }} className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-cyan-500/25">Continue</button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <h2 className="text-xl font-bold text-white mb-2">Set your password</h2>
              <p className="text-gray-400 text-sm mb-6">Choose a strong password</p>
              <form onSubmit={handleSubmit}>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500" />
                  <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 6 characters"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/30" />
                </div>
                <div className="flex gap-3 mt-6">
                  <button type="button" onClick={() => setStep(2)} className="flex-1 py-3 border border-white/10 text-gray-300 font-medium rounded-xl hover:bg-white/5">Back</button>
                  <button type="submit" disabled={loading} className="flex-1 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-cyan-500/25 disabled:opacity-50">
                    {loading ? 'Creating...' : 'Create Account'}
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </div>
        <p className="text-center text-gray-400 text-sm mt-6">
          Already have an account? <Link to="/login" className="text-cyan-400 hover:underline font-medium">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
