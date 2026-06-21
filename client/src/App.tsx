import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './hooks/useTheme';
import { useAuth } from './hooks/useAuth';
import Sidebar from './components/common/Sidebar';

// Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ParentDashboard from './pages/ParentDashboard';
import TeacherDashboard from './pages/TeacherDashboard';
import ChildDashboard from './pages/ChildDashboard';
import AlertsPage from './pages/AlertsPage';
import ChatbotPage from './pages/ChatbotPage';
import ScreenshotAnalysis from './pages/ScreenshotAnalysis';
import VoiceAnalysis from './pages/VoiceAnalysis';
import LearningHub from './pages/LearningHub';
import QuizPage from './pages/QuizPage';
import SOSPage from './pages/SOSPage';
import SettingsPage from './pages/SettingsPage';
import ContactPage from './pages/ContactPage';
import NotFoundPage from './pages/NotFoundPage';

import { useState } from 'react';
import { Shield, Menu } from 'lucide-react';

function ProtectedLayout() {
  const { user, loading } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (loading) return (
    <div className="min-h-screen bg-[#050810] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-[#050810] flex">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-[#070b14]/90 backdrop-blur-md border-b border-white/[0.06] flex items-center justify-between px-4 z-30">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Shield className="w-6 h-6 text-cyan-400" />
            <div className="absolute inset-0 bg-cyan-400/20 blur-md rounded-full" />
          </div>
          <span className="text-md font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
            NetAegis Junior
          </span>
        </div>
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="p-2 rounded-lg bg-white/[0.04] border border-white/10 text-gray-300 hover:text-white"
        >
          <Menu className="w-6 h-6" />
        </button>
      </div>

      <Sidebar 
        collapsed={collapsed} 
        setCollapsed={setCollapsed} 
        mobileOpen={mobileOpen} 
        setMobileOpen={setMobileOpen} 
      />

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div 
          onClick={() => setMobileOpen(false)} 
          className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-35" 
        />
      )}

      <main className={`flex-1 p-4 lg:p-8 transition-all duration-300 min-h-screen overflow-x-hidden ${
        collapsed ? 'lg:ml-20' : 'lg:ml-64'
      } ml-0 pt-20 lg:pt-8 w-full`}>
        <Outlet />
      </main>
    </div>
  );
}

function DashboardRedirect() {
  const { user } = useAuth();
  if (user?.role === 'teacher') return <TeacherDashboard />;
  if (user?.role === 'child') return <ChildDashboard />;
  return <ParentDashboard />;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/contact" element={<ContactPage />} />

      {/* Protected routes */}
      <Route element={<ProtectedLayout />}>
        <Route path="/dashboard" element={<DashboardRedirect />} />
        <Route path="/alerts" element={<AlertsPage />} />
        <Route path="/analyze" element={<AlertsPage />} />
        <Route path="/screenshots" element={<ScreenshotAnalysis />} />
        <Route path="/voice" element={<VoiceAnalysis />} />
        <Route path="/chatbot" element={<ChatbotPage />} />
        <Route path="/learning" element={<LearningHub />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/sos" element={<SOSPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <AppRoutes />
          <Toaster position="top-right" toastOptions={{
            className: '!bg-[#0c1020] !text-white !border !border-white/10',
            duration: 3000,
            style: { background: '#0c1020', color: '#fff', border: '1px solid rgba(255,255,255,0.1)' },
          }} />
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
