import { useState } from 'react';
import { motion } from 'framer-motion';
import { Settings, Bell, Shield, Moon, Sun, Globe, Save } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    emailAlerts: true, smsAlerts: false, pushAlerts: true, criticalOnly: false,
    darkMode: true, language: 'en', autoScan: true, sensitivityLevel: 'medium',
  });

  const toggle = (key: string) => setSettings(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }));
  const save = () => toast.success('Settings saved successfully');

  const Toggle = ({ checked, onChange }: { checked: boolean; onChange: () => void }) => (
    <button onClick={onChange} className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-cyan-500' : 'bg-white/10'}`}>
      <motion.div animate={{ x: checked ? 20 : 2 }} className="absolute top-1 w-4 h-4 rounded-full bg-white" />
    </button>
  );

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-2xl mx-auto space-y-6">
      <div><h1 className="text-2xl font-bold text-white flex items-center gap-2"><Settings className="w-6 h-6 text-gray-400" /> Settings</h1><p className="text-gray-400 text-sm">Manage your NetAegis Junior preferences</p></div>

      {/* Notifications */}
      <div className="p-6 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06]">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Bell className="w-5 h-5 text-cyan-400" /> Notifications</h2>
        <div className="space-y-4">
          {[{ key: 'emailAlerts', label: 'Email Alerts', desc: 'Receive threat alerts via email' },
            { key: 'smsAlerts', label: 'SMS Alerts', desc: 'Get SMS notifications for threats' },
            { key: 'pushAlerts', label: 'Push Notifications', desc: 'Browser push notifications' },
            { key: 'criticalOnly', label: 'Critical Only', desc: 'Only alert for critical threats' }].map(item => (
            <div key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02]">
              <div><p className="text-white text-sm font-medium">{item.label}</p><p className="text-xs text-gray-500">{item.desc}</p></div>
              <Toggle checked={(settings as any)[item.key]} onChange={() => toggle(item.key)} />
            </div>
          ))}
        </div>
      </div>

      {/* AI Engine */}
      <div className="p-6 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06]">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-cyan-400" /> AI Engine</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02]">
            <div><p className="text-white text-sm font-medium">Auto-Scan</p><p className="text-xs text-gray-500">Automatically scan messages</p></div>
            <Toggle checked={settings.autoScan} onChange={() => toggle('autoScan')} />
          </div>
          <div className="p-3 rounded-xl bg-white/[0.02]">
            <p className="text-white text-sm font-medium mb-2">Sensitivity Level</p>
            <div className="flex gap-2">
              {['low', 'medium', 'high'].map(level => (
                <button key={level} onClick={() => setSettings(prev => ({ ...prev, sensitivityLevel: level }))}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                    settings.sensitivityLevel === level ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30' : 'bg-white/[0.04] text-gray-400 border border-transparent'
                  }`}>{level}</button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className="p-6 rounded-2xl bg-[#0c1020]/80 border border-white/[0.06]">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">{settings.darkMode ? <Moon className="w-5 h-5 text-cyan-400" /> : <Sun className="w-5 h-5 text-amber-400" />} Appearance</h2>
        <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02]">
          <div><p className="text-white text-sm font-medium">Dark Mode</p><p className="text-xs text-gray-500">Use dark theme</p></div>
          <Toggle checked={settings.darkMode} onChange={() => toggle('darkMode')} />
        </div>
      </div>

      <button onClick={save} className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-semibold rounded-xl hover:shadow-lg hover:shadow-cyan-500/25 transition-all">
        <Save className="w-5 h-5" /> Save Settings
      </button>
    </motion.div>
  );
}
