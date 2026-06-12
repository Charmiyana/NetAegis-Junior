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

function ProtectedLayout() {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-[#050810] flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
    </div>
  );
  if (!user) return <Navigate to="/login" replace />;
  return (
    <div className="min-h-screen bg-[#050810]">
      <Sidebar />
      <main className="ml-[260px] p-6 pt-8 transition-all duration-300">
        <Outlet />
      </main>
    </div>
  );
}

function DashboardRedirect() {
  const { user } = useAuth();
  if (user?.role === 'teacher') return <TeacherDashboard />;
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
