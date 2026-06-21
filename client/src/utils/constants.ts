// NetAegis Junior - Application Constants

import type { Feature, PricingPlan, Testimonial, NavItem, Badge, Lesson, QuizQuestion } from '../types';

export const API_BASE_URL = 'http://localhost:5000/api';

export const RISK_COLORS: Record<string, string> = {
  safe: '#10b981',
  low: '#3b82f6',
  moderate: '#f59e0b',
  high: '#f97316',
  critical: '#ef4444',
};

export const RISK_LABELS: Record<string, string> = {
  safe: 'Safe',
  low: 'Low Risk',
  moderate: 'Moderate Risk',
  high: 'High Risk',
  critical: 'Critical',
};

export const RISK_BG_COLORS: Record<string, string> = {
  safe: 'bg-emerald-500/20',
  low: 'bg-blue-500/20',
  moderate: 'bg-amber-500/20',
  high: 'bg-orange-500/20',
  critical: 'bg-red-500/20',
};

export const RISK_TEXT_COLORS: Record<string, string> = {
  safe: 'text-emerald-400',
  low: 'text-blue-400',
  moderate: 'text-amber-400',
  high: 'text-orange-400',
  critical: 'text-red-400',
};

export const THREAT_TYPE_ICONS: Record<string, string> = {
  cyberbullying: 'MessageSquareWarning',
  predator: 'UserX',
  self_harm: 'HeartCrack',
  violence: 'Swords',
  drugs: 'Pill',
  sexual_content: 'EyeOff',
  hate_speech: 'Flame',
  phishing: 'Fish',
  personal_info: 'Fingerprint',
  radicalization: 'Zap',
};

export const PLATFORM_ICONS: Record<string, string> = {
  instagram: '📷',
  tiktok: '🎵',
  snapchat: '👻',
  youtube: '▶️',
  twitter: '🐦',
  facebook: '📘',
  discord: '🎮',
  whatsapp: '💬',
  telegram: '✈️',
  reddit: '🔴',
  other: '🌐',
};

export const PLATFORM_COLORS: Record<string, string> = {
  instagram: '#E1306C',
  tiktok: '#00f2ea',
  snapchat: '#FFFC00',
  youtube: '#FF0000',
  twitter: '#1DA1F2',
  facebook: '#4267B2',
  discord: '#5865F2',
  whatsapp: '#25D366',
  telegram: '#0088cc',
  reddit: '#FF4500',
  other: '#6B7280',
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', path: '/dashboard', icon: 'LayoutDashboard' },
  { label: 'Alerts', path: '/alerts', icon: 'Bell' },
  { label: 'Analyze Text', path: '/analyze/text', icon: 'FileText' },
  { label: 'Screenshots', path: '/analyze/screenshot', icon: 'Camera' },
  { label: 'Voice Analysis', path: '/analyze/voice', icon: 'Mic' },
  { label: 'AI Chatbot', path: '/chatbot', icon: 'Bot' },
  { label: 'Learning Hub', path: '/learning', icon: 'GraduationCap' },
  { label: 'Quiz', path: '/quiz', icon: 'Trophy' },
  { label: 'SOS', path: '/sos', icon: 'AlertTriangle' },
  { label: 'Settings', path: '/settings', icon: 'Settings' },
];

export const FEATURE_LIST: Feature[] = [
  {
    icon: 'Shield',
    title: 'AI Threat Detection',
    description: 'Advanced machine learning models scan messages, images, and voice for potential threats in real-time.',
    category: 'Detection',
  },
  {
    icon: 'Eye',
    title: 'Content Monitoring',
    description: 'Monitor social media platforms and messaging apps for harmful content automatically.',
    category: 'Monitoring',
  },
  {
    icon: 'Bell',
    title: 'Instant Alerts',
    description: 'Receive real-time notifications when threats are detected, with AI-powered explanations.',
    category: 'Protection',
  },
  {
    icon: 'Brain',
    title: 'Smart Analysis',
    description: 'Context-aware AI understands nuance, sarcasm, and hidden threats in conversations.',
    category: 'Detection',
  },
  {
    icon: 'Camera',
    title: 'Screenshot Analysis',
    description: 'Upload screenshots for instant AI-powered threat detection and risk assessment.',
    category: 'Detection',
  },
  {
    icon: 'Mic',
    title: 'Voice Detection',
    description: 'Analyze voice messages and audio clips for threatening or harmful content.',
    category: 'Detection',
  },
  {
    icon: 'Bot',
    title: 'Safety Chatbot',
    description: 'Child-friendly AI chatbot that teaches online safety through interactive conversations.',
    category: 'Education',
  },
  {
    icon: 'GraduationCap',
    title: 'Learning Hub',
    description: 'Interactive lessons and quizzes to educate children about digital safety.',
    category: 'Education',
  },
  {
    icon: 'BarChart3',
    title: 'Analytics Dashboard',
    description: 'Comprehensive dashboard with threat trends, risk scores, and platform breakdowns.',
    category: 'Monitoring',
  },
  {
    icon: 'Users',
    title: 'Multi-Child Support',
    description: 'Monitor multiple children from a single dashboard with individual risk profiles.',
    category: 'Monitoring',
  },
  {
    icon: 'School',
    title: 'Teacher Portal',
    description: 'Dedicated dashboard for educators to monitor classroom digital safety anonymously.',
    category: 'Protection',
  },
  {
    icon: 'AlertTriangle',
    title: 'SOS Emergency',
    description: 'One-tap emergency button that instantly alerts parents and authorities when needed.',
    category: 'Protection',
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Basic protection for getting started',
    features: [
      'Basic text analysis',
      '1 child profile',
      'Email alerts',
      'Safety score tracking',
      '10 scans per day',
      'Community support',
    ],
    isPopular: false,
    cta: 'Get Started Free',
  },
  {
    name: 'Pro',
    price: '$9.99',
    period: 'per month',
    description: 'Full AI protection for families',
    features: [
      'Unlimited AI analysis',
      'Up to 5 child profiles',
      'Real-time alerts (email, SMS, push)',
      'Screenshot & voice analysis',
      'Advanced analytics dashboard',
      'AI Safety Chatbot',
      'Learning Hub & quizzes',
      'SOS emergency button',
      'Priority support',
    ],
    isPopular: true,
    cta: 'Start Pro Trial',
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    period: 'per school',
    description: 'School-wide digital safety solution',
    features: [
      'Everything in Pro',
      'Unlimited student profiles',
      'Teacher dashboard',
      'Anonymous class reports',
      'API access',
      'Custom integrations',
      'Dedicated account manager',
      'Training & onboarding',
      'SLA guarantee',
      'Custom branding',
    ],
    isPopular: false,
    cta: 'Contact Sales',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    name: 'Sarah Mitchell',
    role: 'Parent of 3',
    quote: 'NetAegis Junior caught cyberbullying messages on my daughter\'s Instagram that I would have never seen. The AI explanation helped me understand the situation and have a meaningful conversation with her.',
    avatar: 'SM',
    rating: 5,
  },
  {
    name: 'David Chen',
    role: 'Middle School Teacher',
    quote: 'The teacher dashboard gives me anonymized insights into my students\' online safety. I\'ve been able to intervene early in several concerning situations without violating privacy.',
    avatar: 'DC',
    rating: 5,
  },
  {
    name: 'Maria Rodriguez',
    role: 'Parent & Tech Professional',
    quote: 'As someone in tech, I\'m impressed by NetAegis Junior\'s AI accuracy. It understands context and doesn\'t just flag random keywords. The threat analysis reports are incredibly detailed.',
    avatar: 'MR',
    rating: 5,
  },
  {
    name: 'James Thompson',
    role: 'School Principal',
    quote: 'We deployed NetAegis Junior across our entire school district. The reduction in cyberbullying incidents has been remarkable. Parents and teachers finally have the tools they need.',
    avatar: 'JT',
    rating: 5,
  },
];

export const QUIZ_QUESTIONS: Record<string, QuizQuestion[]> = {
  beginner: [
    { id: 'b1', question: 'What should you do if a stranger asks for your personal information online?', options: ['Share it to be polite', 'Ignore and tell a trusted adult', 'Give fake information', 'Block everyone online'], correctAnswer: 1, explanation: 'Never share personal info with strangers. Always tell a trusted adult when someone asks.', category: 'Privacy' },
    { id: 'b2', question: 'Which of these is considered personal information?', options: ['Your favorite color', 'Your home address', 'Your favorite movie', 'Your favorite food'], correctAnswer: 1, explanation: 'Your home address is personal information that should never be shared with strangers online.', category: 'Privacy' },
    { id: 'b3', question: 'What is cyberbullying?', options: ['Playing video games online', 'Using computers at school', 'Being mean to someone online repeatedly', 'Chatting with friends'], correctAnswer: 2, explanation: 'Cyberbullying is when someone repeatedly uses digital devices to harass, threaten, or embarrass another person.', category: 'Safety' },
    { id: 'b4', question: 'What makes a strong password?', options: ['Your birthday', 'The word "password"', 'A mix of letters, numbers, and symbols', 'Your pet\'s name'], correctAnswer: 2, explanation: 'Strong passwords use a combination of uppercase/lowercase letters, numbers, and symbols.', category: 'Security' },
    { id: 'b5', question: 'If someone online makes you feel uncomfortable, what should you do?', options: ['Keep talking to them', 'Tell a parent or trusted adult', 'Give them what they want', 'Delete the app and hope they go away'], correctAnswer: 1, explanation: 'Always tell a trusted adult when someone makes you uncomfortable online. They can help keep you safe.', category: 'Safety' },
    { id: 'b6', question: 'Is it safe to meet someone in person that you only know online?', options: ['Yes, if they seem nice', 'Only if they send photos', 'No, never without a trusted adult', 'Yes, in a public place'], correctAnswer: 2, explanation: 'Never meet online strangers in person without a trusted adult. People online may not be who they claim to be.', category: 'Safety' },
    { id: 'b7', question: 'What should you do before posting a photo online?', options: ['Add lots of filters', 'Think about who might see it', 'Tag everyone you know', 'Make sure you look good'], correctAnswer: 1, explanation: 'Always think about who might see your photo and what information it reveals before posting.', category: 'Privacy' },
    { id: 'b8', question: 'What is phishing?', options: ['A type of fishing sport', 'Fake messages trying to steal your info', 'A computer game', 'A social media platform'], correctAnswer: 1, explanation: 'Phishing is when scammers send fake messages pretending to be someone you trust to steal your information.', category: 'Security' },
    { id: 'b9', question: 'Who should know your passwords?', options: ['Your best friend', 'Everyone at school', 'Only your parents/guardians', 'No one at all'], correctAnswer: 2, explanation: 'Only share passwords with your parents or guardians. They need them to help keep you safe.', category: 'Security' },
    { id: 'b10', question: 'What is the best thing to do if you see cyberbullying happening to someone else?', options: ['Join in', 'Ignore it', 'Tell a trusted adult and support the victim', 'Share screenshots everywhere'], correctAnswer: 2, explanation: 'Be an upstander! Tell a trusted adult and support the person being bullied. Don\'t be a bystander.', category: 'Safety' },
  ],
  intermediate: [
    { id: 'i1', question: 'What is two-factor authentication (2FA)?', options: ['Using two passwords', 'A second verification step beyond your password', 'Having two accounts', 'Logging in twice'], correctAnswer: 1, explanation: '2FA adds an extra layer of security by requiring a second verification step, like a code sent to your phone.', category: 'Security' },
    { id: 'i2', question: 'What is a digital footprint?', options: ['Footprints made by robots', 'The trail of data you leave online', 'A type of computer virus', 'A website tracker'], correctAnswer: 1, explanation: 'Your digital footprint is the trail of data you leave behind when using the internet, including posts, searches, and more.', category: 'Privacy' },
    { id: 'i3', question: 'What should you check before clicking a link in an email?', options: ['If it has emojis', 'The sender\'s address and URL destination', 'If it has pictures', 'If it asks nicely'], correctAnswer: 1, explanation: 'Always verify the sender\'s email address and hover over links to check the URL before clicking.', category: 'Security' },
    { id: 'i4', question: 'What is doxxing?', options: ['A type of exercise', 'Publishing someone\'s private info online', 'A video game term', 'A social media trend'], correctAnswer: 1, explanation: 'Doxxing is the malicious act of publishing someone\'s private information online without their consent.', category: 'Privacy' },
    { id: 'i5', question: 'How can you tell if a website is secure?', options: ['It has a cool design', 'It starts with https:// and has a lock icon', 'It loads fast', 'It has lots of ads'], correctAnswer: 1, explanation: 'Secure websites use HTTPS (look for the padlock icon) which encrypts data between your browser and the site.', category: 'Security' },
    { id: 'i6', question: 'What is social engineering?', options: ['Building social media apps', 'Manipulating people to reveal confidential info', 'Engineering social networks', 'A school subject'], correctAnswer: 1, explanation: 'Social engineering is manipulating people into divulging confidential information or taking harmful actions.', category: 'Security' },
    { id: 'i7', question: 'What should you do if you receive a suspicious DM from a friend\'s account?', options: ['Reply immediately', 'Click any links they send', 'Verify with them through another channel', 'Forward it to everyone'], correctAnswer: 2, explanation: 'Their account might be hacked. Contact them through a different method to verify they actually sent the message.', category: 'Security' },
    { id: 'i8', question: 'What is catfishing?', options: ['Fishing for cats', 'Creating a fake online identity to deceive others', 'A type of social media filter', 'A mobile game'], correctAnswer: 1, explanation: 'Catfishing is creating a fake identity online to lure people into emotional or romantic relationships.', category: 'Safety' },
    { id: 'i9', question: 'Why is public Wi-Fi potentially dangerous?', options: ['It\'s too slow', 'Hackers can intercept your data', 'It uses too much battery', 'It\'s always down'], correctAnswer: 1, explanation: 'Public Wi-Fi networks are often unencrypted, making it easy for hackers to intercept your data and passwords.', category: 'Security' },
    { id: 'i10', question: 'What is the best way to handle online hate speech?', options: ['Respond with more hate', 'Report it and don\'t engage', 'Share it to show others', 'Ignore platform rules'], correctAnswer: 1, explanation: 'Report hate speech to the platform and don\'t engage. Responding can escalate the situation.', category: 'Safety' },
  ],
  advanced: [
    { id: 'a1', question: 'What is end-to-end encryption?', options: ['Encrypting only the beginning of a message', 'Only the sender and recipient can read messages', 'A type of password', 'Government surveillance tool'], correctAnswer: 1, explanation: 'End-to-end encryption ensures only the sender and recipient can read messages, not even the service provider.', category: 'Security' },
    { id: 'a2', question: 'What is a VPN and when should you use one?', options: ['Virtual Private Network - for secure browsing', 'Video Playing Network - for streaming', 'Very Personal Notebook - for diary', 'Visual Processing Node - for images'], correctAnswer: 0, explanation: 'A VPN creates an encrypted tunnel for your internet traffic, protecting your privacy, especially on public networks.', category: 'Security' },
    { id: 'a3', question: 'What is the GDPR and why is it important?', options: ['A video game rating', 'EU data protection regulation', 'A social media platform', 'A type of encryption'], correctAnswer: 1, explanation: 'GDPR is the EU\'s data protection law that gives people control over their personal data and requires companies to protect it.', category: 'Privacy' },
    { id: 'a4', question: 'What is a zero-day vulnerability?', options: ['A vulnerability on the first day of the month', 'A software flaw unknown to the vendor', 'A type of computer virus', 'A testing term'], correctAnswer: 1, explanation: 'A zero-day vulnerability is a software security flaw that\'s unknown to the vendor and has no available patch.', category: 'Security' },
    { id: 'a5', question: 'What is the difference between privacy and security?', options: ['They mean the same thing', 'Security protects data, privacy controls who accesses it', 'Privacy is more important', 'Security is only for companies'], correctAnswer: 1, explanation: 'Security protects data from unauthorized access, while privacy is about controlling who has access to your personal information.', category: 'Privacy' },
    { id: 'a6', question: 'What is deepfake technology and why is it concerning?', options: ['A new social media filter', 'AI-generated fake media that looks real', 'A type of computer game', 'An advanced camera feature'], correctAnswer: 1, explanation: 'Deepfakes use AI to create fake but realistic-looking videos/audio, which can be used for misinformation and fraud.', category: 'Safety' },
    { id: 'a7', question: 'What is metadata and why should you care about it?', options: ['Random data', 'Hidden data about files that reveals info about you', 'A type of cryptocurrency', 'Meta\'s private data'], correctAnswer: 1, explanation: 'Metadata is data about data - photos contain location, time, device info that can reveal your habits and location.', category: 'Privacy' },
    { id: 'a8', question: 'What is a man-in-the-middle attack?', options: ['A person standing between two computers', 'An attacker intercepting communication between two parties', 'A network configuration', 'A type of firewall'], correctAnswer: 1, explanation: 'A MITM attack is when an attacker secretly intercepts and possibly alters communication between two parties.', category: 'Security' },
    { id: 'a9', question: 'What role does AI play in modern cybersecurity threats?', options: ['AI is only used for defense', 'AI can be used for both attacks and defense', 'AI has no role in cybersecurity', 'AI only creates viruses'], correctAnswer: 1, explanation: 'AI is a double-edged sword - it powers advanced threat detection but also enables sophisticated attacks like deepfakes and automated hacking.', category: 'Security' },
    { id: 'a10', question: 'What is COPPA and how does it protect children online?', options: ['A video game rating system', 'US law protecting children\'s online privacy under 13', 'A type of antivirus software', 'A social media platform for kids'], correctAnswer: 1, explanation: 'COPPA is a US federal law that protects children under 13 by restricting how websites collect and use their personal data.', category: 'Privacy' },
  ],
};

export const LESSONS: Lesson[] = [
  {
    id: 'l1',
    title: 'Internet Safety Basics',
    description: 'Learn the fundamentals of staying safe online, from password protection to recognizing scams.',
    content: 'The internet is an amazing tool, but it\'s important to know how to use it safely. In this lesson, you\'ll learn about strong passwords, recognizing phishing attempts, and keeping your personal information private. Remember: never share your full name, address, phone number, or school name with strangers online.',
    category: 'Fundamentals',
    icon: 'Shield',
    duration: '15 min',
    difficulty: 'beginner',
    order: 1,
  },
  {
    id: 'l2',
    title: 'Recognizing Cyberbullying',
    description: 'Understand what cyberbullying looks like and learn how to respond effectively.',
    content: 'Cyberbullying can take many forms: mean messages, embarrassing photos, exclusion from online groups, or spreading rumors. If you experience cyberbullying, remember: don\'t respond to the bully, save evidence (screenshots), tell a trusted adult, and block the person. You are not alone, and it\'s never your fault.',
    category: 'Safety',
    icon: 'MessageSquareWarning',
    duration: '20 min',
    difficulty: 'beginner',
    order: 2,
  },
  {
    id: 'l3',
    title: 'Social Media Privacy',
    description: 'Master privacy settings across popular social media platforms.',
    content: 'Every social media platform has privacy settings that help protect your information. Learn how to set your accounts to private, control who can see your posts, limit who can message you, and manage your digital footprint. Remember: once something is posted online, it can be very difficult to completely remove.',
    category: 'Privacy',
    icon: 'Lock',
    duration: '25 min',
    difficulty: 'intermediate',
    order: 3,
  },
  {
    id: 'l4',
    title: 'Stranger Danger Online',
    description: 'Learn to identify and avoid online predators and suspicious contacts.',
    content: 'Online predators often pose as young people and try to build trust over time. Watch for warning signs: excessive compliments, asking to keep conversations secret, requesting personal photos, trying to isolate you from friends and family, or asking to meet in person. Always tell a trusted adult if someone online makes you uncomfortable.',
    category: 'Safety',
    icon: 'UserX',
    duration: '20 min',
    difficulty: 'beginner',
    order: 4,
  },
  {
    id: 'l5',
    title: 'Digital Footprint',
    description: 'Understand how your online activities create a permanent record.',
    content: 'Everything you do online leaves a trace - this is your digital footprint. Posts, comments, likes, searches, and even websites you visit contribute to it. Future employers, colleges, and others may see this information. Think before you post: would you be comfortable if your parents, teachers, or future employers saw this?',
    category: 'Privacy',
    icon: 'Footprints',
    duration: '15 min',
    difficulty: 'intermediate',
    order: 5,
  },
  {
    id: 'l6',
    title: 'Phishing & Scams',
    description: 'Detect and avoid phishing attempts, scams, and fraudulent websites.',
    content: 'Phishing attacks try to trick you into revealing personal information by pretending to be trustworthy. Look for: misspelled URLs, urgent language, too-good-to-be-true offers, requests for personal information, and suspicious email addresses. When in doubt, go directly to the website instead of clicking links.',
    category: 'Security',
    icon: 'Fish',
    duration: '20 min',
    difficulty: 'intermediate',
    order: 6,
  },
  {
    id: 'l7',
    title: 'Healthy Screen Time',
    description: 'Balance your online and offline life for better mental health.',
    content: 'While technology is great, too much screen time can affect your sleep, mental health, and relationships. Tips for healthy balance: set time limits, take regular breaks (20-20-20 rule), don\'t use screens before bed, prioritize face-to-face interactions, and find offline hobbies you enjoy.',
    category: 'Wellness',
    icon: 'Heart',
    duration: '15 min',
    difficulty: 'beginner',
    order: 7,
  },
  {
    id: 'l8',
    title: 'Advanced Threat Defense',
    description: 'Learn about advanced cyber threats and how to protect yourself.',
    content: 'As technology evolves, so do threats. Learn about deepfakes, AI-generated scams, social engineering, ransomware, and data breaches. Use multi-factor authentication, keep software updated, use a password manager, be cautious with downloads, and regularly review your privacy settings across all platforms.',
    category: 'Security',
    icon: 'ShieldAlert',
    duration: '30 min',
    difficulty: 'advanced',
    order: 8,
  },
];

export const BADGES: Badge[] = [
  { id: 'badge1', name: 'Safety Starter', description: 'Complete your first lesson', icon: '🛡️', color: '#10b981', isEarned: false, requirement: 'Complete 1 lesson' },
  { id: 'badge2', name: 'Quiz Whiz', description: 'Score 80%+ on a beginner quiz', icon: '🧠', color: '#3b82f6', isEarned: false, requirement: 'Score 80%+ on beginner quiz' },
  { id: 'badge3', name: 'Privacy Pro', description: 'Complete all privacy lessons', icon: '🔒', color: '#7c3aed', isEarned: false, requirement: 'Complete all privacy lessons' },
  { id: 'badge4', name: 'Cyber Guardian', description: 'Complete all safety lessons', icon: '⚔️', color: '#f59e0b', isEarned: false, requirement: 'Complete all safety lessons' },
  { id: 'badge5', name: 'Perfect Score', description: 'Get 100% on any quiz', icon: '🏆', color: '#ef4444', isEarned: false, requirement: 'Score 100% on any quiz' },
  { id: 'badge6', name: 'Chat Champion', description: 'Have 10 conversations with the AI chatbot', icon: '💬', color: '#06b6d4', isEarned: false, requirement: 'Complete 10 chatbot conversations' },
  { id: 'badge7', name: 'Streak Master', description: 'Complete lessons 7 days in a row', icon: '🔥', color: '#f97316', isEarned: false, requirement: '7-day learning streak' },
  { id: 'badge8', name: 'Report Hero', description: 'Report your first suspicious activity', icon: '🦸', color: '#ec4899', isEarned: false, requirement: 'Report suspicious activity' },
  { id: 'badge9', name: 'Knowledge Ninja', description: 'Complete all intermediate quizzes', icon: '🥷', color: '#6366f1', isEarned: false, requirement: 'Complete all intermediate quizzes' },
  { id: 'badge10', name: 'Cyber Expert', description: 'Complete all advanced content', icon: '🎓', color: '#14b8a6', isEarned: false, requirement: 'Complete all advanced content' },
];

export const DEMO_WEEKLY_TRENDS = [
  { day: 'Mon', threats: 12, alerts: 5, resolved: 4 },
  { day: 'Tue', threats: 8, alerts: 3, resolved: 3 },
  { day: 'Wed', threats: 15, alerts: 7, resolved: 6 },
  { day: 'Thu', threats: 6, alerts: 2, resolved: 2 },
  { day: 'Fri', threats: 20, alerts: 9, resolved: 7 },
  { day: 'Sat', threats: 25, alerts: 12, resolved: 10 },
  { day: 'Sun', threats: 10, alerts: 4, resolved: 4 },
];

export const DEMO_PLATFORM_BREAKDOWN = [
  { platform: 'instagram' as const, threats: 35, percentage: 30, color: '#E1306C' },
  { platform: 'tiktok' as const, threats: 28, percentage: 24, color: '#00f2ea' },
  { platform: 'snapchat' as const, threats: 18, percentage: 15, color: '#FFFC00' },
  { platform: 'discord' as const, threats: 15, percentage: 13, color: '#5865F2' },
  { platform: 'youtube' as const, threats: 12, percentage: 10, color: '#FF0000' },
  { platform: 'other' as const, threats: 9, percentage: 8, color: '#6B7280' },
];
