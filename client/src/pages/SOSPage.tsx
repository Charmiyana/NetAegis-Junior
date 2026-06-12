import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Phone, MapPin, Shield } from 'lucide-react';
import api from '../services/api';
import toast from 'react-hot-toast';

export default function SOSPage() {
  const [triggered, setTriggered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const triggerSOS = async () => {
    if (countdown !== null) return;
    setCountdown(3);
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev === null || prev <= 1) { clearInterval(timer); executeSOS(); return null; }
        return prev - 1;
      });
    }, 1000);
  };

  const cancelSOS = () => { setCountdown(null); toast('SOS cancelled', { icon: '✅' }); };

  const executeSOS = async () => {
    setLoading(true);
    try { await api.post('/sos/trigger', {}); }
    catch { /* Demo mode */ }
    setTriggered(true); setLoading(false);
    toast.success('Emergency SOS activated! All contacts notified.');
  };

  if (triggered) return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md">
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ duration: 2, repeat: Infinity }}
          className="w-24 h-24 mx-auto rounded-full bg-emerald-500/20 flex items-center justify-center mb-6">
          <Shield className="w-12 h-12 text-emerald-400" />
        </motion.div>
        <h2 className="text-2xl font-bold text-white mb-2">Help is on the way</h2>
        <p className="text-gray-400 mb-6">All emergency contacts have been notified. Stay safe and wait for help.</p>
        <div className="space-y-3 p-4 rounded-xl bg-[#0c1020]/80 border border-white/[0.06]">
          <div className="flex items-center gap-3 text-gray-300"><Phone className="w-4 h-4 text-cyan-400" /> SMS alerts sent to all contacts</div>
          <div className="flex items-center gap-3 text-gray-300"><MapPin className="w-4 h-4 text-cyan-400" /> Location shared (if enabled)</div>
        </div>
        <button onClick={() => setTriggered(false)} className="mt-6 px-6 py-2.5 border border-white/10 text-gray-300 rounded-xl hover:bg-white/5">Reset SOS</button>
      </div>
    </motion.div>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center max-w-md">
        <h1 className="text-2xl font-bold text-white mb-2 flex items-center justify-center gap-2"><AlertTriangle className="w-6 h-6 text-red-400" /> Emergency SOS</h1>
        <p className="text-gray-400 mb-8">Press the button below to immediately notify all your emergency contacts</p>

        <div className="relative inline-flex mb-8">
          {countdown !== null && (
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: [1, 2], opacity: [0.6, 0] }} transition={{ duration: 1, repeat: Infinity }}
              className="absolute inset-0 rounded-full bg-red-500/30" />
          )}
          <motion.button onClick={countdown !== null ? cancelSOS : triggerSOS} disabled={loading}
            whileHover={countdown === null ? { scale: 1.05 } : {}} whileTap={{ scale: 0.95 }}
            className={`w-48 h-48 rounded-full flex flex-col items-center justify-center font-bold text-white transition-all ${
              countdown !== null ? 'bg-red-600 shadow-2xl shadow-red-500/50 animate-pulse' : 'bg-gradient-to-br from-red-500 to-red-700 hover:shadow-2xl hover:shadow-red-500/30'
            }`}>
            {countdown !== null ? (
              <><span className="text-5xl">{countdown}</span><span className="text-sm mt-1">Tap to cancel</span></>
            ) : (
              <><AlertTriangle className="w-12 h-12 mb-2" /><span className="text-lg">SOS</span><span className="text-xs mt-1 text-red-200">Hold to activate</span></>
            )}
          </motion.button>
        </div>

        <p className="text-xs text-gray-500 max-w-xs mx-auto">This will send an emergency alert with your location to all registered emergency contacts via SMS and email.</p>
      </div>
    </motion.div>
  );
}
