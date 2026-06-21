// NetAegis Junior - Complete Type Definitions

export type RiskLevel = 'safe' | 'low' | 'moderate' | 'high' | 'critical';

export type UserRole = 'parent' | 'teacher' | 'child' | 'admin';

export type AlertStatus = 'active' | 'resolved' | 'dismissed' | 'escalated';

export type ThreatSeverity = 'low' | 'medium' | 'high' | 'critical';

export type Platform =
  | 'instagram'
  | 'tiktok'
  | 'snapchat'
  | 'youtube'
  | 'twitter'
  | 'facebook'
  | 'discord'
  | 'whatsapp'
  | 'telegram'
  | 'reddit'
  | 'other';

export type ThreatType =
  | 'cyberbullying'
  | 'predator'
  | 'self_harm'
  | 'violence'
  | 'drugs'
  | 'sexual_content'
  | 'hate_speech'
  | 'phishing'
  | 'personal_info'
  | 'radicalization';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  avatar?: string;
  children?: Child[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Child {
  id: string;
  name: string;
  age: number;
  parent: string;
  platforms: Platform[];
  safetyScore: number;
  riskLevel: RiskLevel;
  totalThreats: number;
  activeAlerts: number;
  avatar?: string;
  lastActive?: string;
}

export interface Alert {
  id: string;
  child: string | Child;
  parent: string;
  threatType: ThreatType;
  severity: ThreatSeverity;
  riskScore: number;
  platform: Platform;
  message: string;
  aiExplanation: string;
  evidence: string[];
  recommendations: string[];
  status: AlertStatus;
  resolvedAt?: string;
  resolvedBy?: string;
  dismissedAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface ThreatAnalysis {
  threatTypes: Array<{
    type: ThreatType;
    score: number;
    confidence: number;
  }>;
  overallScore: number;
  riskLevel: RiskLevel;
  confidence: number;
  evidence: string[];
  explanation: string;
  recommendations: string[];
}

export interface Threat {
  id: string;
  analyzedText: string;
  source: string;
  platform: Platform;
  threatTypes: ThreatType[];
  overallScore: number;
  riskLevel: RiskLevel;
  aiAnalysis: ThreatAnalysis;
  child?: string | Child;
  createdAt: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  category: string;
}

export interface Quiz {
  id: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  questions: QuizQuestion[];
  score: number;
  badges: Badge[];
  completedAt?: string;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  earnedAt?: string;
  isEarned: boolean;
  requirement: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  content: string;
  category: string;
  icon: string;
  duration: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  progress?: number;
  isCompleted?: boolean;
  order: number;
}

export interface WeeklyTrend {
  day: string;
  threats: number;
  alerts: number;
  resolved: number;
}

export interface PlatformBreakdownItem {
  platform: Platform;
  threats: number;
  percentage: number;
  color: string;
}

export interface RecentActivity {
  id: string;
  type: 'threat' | 'alert' | 'resolved' | 'info';
  title: string;
  description: string;
  platform: Platform;
  severity: ThreatSeverity;
  timestamp: string;
}

export interface DashboardData {
  threatsToday: number;
  activeAlerts: number;
  riskLevel: RiskLevel;
  devices: number;
  safetyScore: number;
  weeklyTrends: WeeklyTrend[];
  platformBreakdown: PlatformBreakdownItem[];
  recentActivity: RecentActivity[];
  childrenOverview: Child[];
}

export interface ClassReport {
  id: string;
  studentAlias: string;
  riskLevel: RiskLevel;
  incidentCount: number;
  lastIncident: string;
  status: string;
}

export interface TeacherDashboardData {
  safetyIndex: number;
  totalStudents: number;
  atRiskStudents: number;
  classReports: ClassReport[];
  threatTrends: WeeklyTrend[];
  recommendations: string[];
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: UserRole;
  phone?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AlertFilters {
  severity?: ThreatSeverity;
  status?: AlertStatus;
  platform?: Platform;
  dateFrom?: string;
  dateTo?: string;
  childId?: string;
  page?: number;
  limit?: number;
}

export interface AnalysisResult {
  id: string;
  type: 'text' | 'screenshot' | 'voice';
  analysis: ThreatAnalysis;
  fileName?: string;
  fileUrl?: string;
  originalText?: string;
  createdAt: string;
}

export interface NavItem {
  label: string;
  path: string;
  icon: string;
  badge?: number;
}

export interface Feature {
  icon: string;
  title: string;
  description: string;
  category: string;
}

export interface PricingPlan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  isPopular: boolean;
  cta: string;
}

export interface Testimonial {
  name: string;
  role: string;
  quote: string;
  avatar: string;
  rating: number;
}

export interface SOSContact {
  id: string;
  name: string;
  phone: string;
  relationship: string;
}

export interface NotificationPreferences {
  email: boolean;
  push: boolean;
  sms: boolean;
  alertThreshold: RiskLevel;
  dailyReport: boolean;
  weeklyReport: boolean;
}
