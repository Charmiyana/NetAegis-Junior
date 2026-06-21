"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_js_1 = require("../middleware/auth.js");
const Quiz_js_1 = __importDefault(require("../models/Quiz.js"));
const LESSONS = [
    { id: '1', title: 'What is Cyberbullying?', category: 'awareness', duration: '10 min', difficulty: 'beginner', content: 'Learn to identify different forms of cyberbullying including harassment, exclusion, and impersonation. Understand the impact it has and how to respond effectively.', icon: 'shield-alert' },
    { id: '2', title: 'Recognizing Online Grooming', category: 'safety', duration: '15 min', difficulty: 'intermediate', content: 'Understand the stages of online grooming - targeting, gaining trust, filling a need, isolating, sexualizing, and maintaining control. Learn the warning signs.', icon: 'eye' },
    { id: '3', title: 'Phishing & Scam Detection', category: 'security', duration: '12 min', difficulty: 'beginner', content: 'Learn to identify phishing emails, fake websites, and social engineering attacks. Practice spotting red flags in suspicious messages.', icon: 'fish' },
    { id: '4', title: 'Password Security', category: 'security', duration: '8 min', difficulty: 'beginner', content: 'Create strong passwords, understand two-factor authentication, and learn why password managers are important for your online safety.', icon: 'lock' },
    { id: '5', title: 'Social Media Safety', category: 'privacy', duration: '15 min', difficulty: 'beginner', content: 'Configure privacy settings, understand what you should and should not share, and learn about digital footprints that last forever.', icon: 'users' },
    { id: '6', title: 'Dealing with Strangers Online', category: 'safety', duration: '10 min', difficulty: 'beginner', content: 'Learn how to handle friend requests from unknown people, what information to never share, and when to involve trusted adults.', icon: 'user-x' },
    { id: '7', title: 'Digital Wellness & Screen Time', category: 'wellness', duration: '10 min', difficulty: 'beginner', content: 'Understand healthy technology habits, managing screen time, recognizing signs of technology addiction, and maintaining balance.', icon: 'heart' },
    { id: '8', title: 'Reporting & Getting Help', category: 'action', duration: '8 min', difficulty: 'beginner', content: 'Know how to report cyberbullying, harassment, and other threats on different platforms. Learn who to talk to and where to get help.', icon: 'life-buoy' },
];
const QUIZ_QUESTIONS = {
    easy: [
        { id: 1, question: 'What should you do if a stranger online asks for your home address?', options: ['Share it politely', 'Never share it and tell an adult', 'Share only your street name', 'Ignore the message'], correct: 1 },
        { id: 2, question: 'What is a strong password?', options: ['Your birthday', 'Your pet name', 'A mix of letters, numbers, and symbols', '123456'], correct: 2 },
        { id: 3, question: 'If someone is being mean to you online, what should you do first?', options: ['Be mean back', 'Tell a trusted adult', 'Delete your account', 'Ignore it forever'], correct: 1 },
        { id: 4, question: 'Is it safe to click on links from unknown senders?', options: ['Yes, always', 'Only on weekends', 'No, it could be dangerous', 'Only if it looks interesting'], correct: 2 },
        { id: 5, question: 'What information should you NEVER share online?', options: ['Your favorite color', 'Your full name and address', 'Your favorite movie', 'Your hobby'], correct: 1 },
        { id: 6, question: 'What does phishing mean?', options: ['Catching fish', 'A type of video game', 'Tricking people into sharing personal info', 'A social media platform'], correct: 2 },
        { id: 7, question: 'Should you accept friend requests from people you don\'t know?', options: ['Yes, to make more friends', 'No, they could be anyone', 'Only if they look nice', 'Only on Instagram'], correct: 1 },
        { id: 8, question: 'What should you do if someone asks you to keep an online friendship secret?', options: ['Keep the secret', 'Tell a trusted adult immediately', 'Tell only your best friend', 'Block them after a week'], correct: 1 },
        { id: 9, question: 'What is cyberbullying?', options: ['Playing games online', 'Using technology to hurt or harass someone', 'Posting photos online', 'Using the internet'], correct: 1 },
        { id: 10, question: 'Is it okay to share your password with your best friend?', options: ['Yes, best friends share everything', 'No, passwords should be private', 'Only if they ask nicely', 'Only for gaming accounts'], correct: 1 },
    ],
    medium: [
        { id: 1, question: 'What is two-factor authentication (2FA)?', options: ['Having two passwords', 'An extra verification step beyond your password', 'Using two different browsers', 'Logging in twice'], correct: 1 },
        { id: 2, question: 'Which is a sign of online grooming?', options: ['Someone liking your public posts', 'An adult asking you to keep your chats secret', 'Getting a friend request', 'Someone commenting on your photo'], correct: 1 },
        { id: 3, question: 'What is a digital footprint?', options: ['Footprints on your keyboard', 'The trail of data you leave online', 'A type of computer virus', 'Your computer\'s memory'], correct: 1 },
        { id: 4, question: 'What should you check before clicking a link in an email?', options: ['The font size', 'The sender\'s email address and the URL', 'The email\'s color scheme', 'The time it was sent'], correct: 1 },
        { id: 5, question: 'What is social engineering?', options: ['Building social media apps', 'Manipulating people into revealing confidential info', 'Engineering social networks', 'Programming chatbots'], correct: 1 },
        { id: 6, question: 'Which of these is NOT a type of cyberbullying?', options: ['Sending threatening messages', 'Spreading rumors online', 'Giving genuine compliments', 'Sharing embarrassing photos without consent'], correct: 2 },
        { id: 7, question: 'What should you do if you receive a message saying you won a prize?', options: ['Click the link to claim it', 'Share it with friends', 'Ignore it — it\'s likely a scam', 'Reply with your address'], correct: 2 },
        { id: 8, question: 'Why is it important to log out of accounts on shared devices?', options: ['To save battery', 'To prevent others from accessing your accounts', 'To free up storage', 'It\'s not important'], correct: 1 },
        { id: 9, question: 'What does VPN stand for and what does it do?', options: ['Very Private Network — blocks ads', 'Virtual Private Network — encrypts your connection', 'Visual Processing Node — speeds up graphics', 'Virtual Public Network — shares your data'], correct: 1 },
        { id: 10, question: 'If someone threatens to share your private photos unless you do something, this is called:', options: ['Pranking', 'Sextortion/blackmail', 'Trolling', 'Catfishing'], correct: 1 },
    ],
    hard: [
        { id: 1, question: 'What is a man-in-the-middle attack?', options: ['When someone stands between two computers', 'When an attacker intercepts communication between two parties', 'A type of video game strategy', 'A social media challenge'], correct: 1 },
        { id: 2, question: 'What is the difference between HTTP and HTTPS?', options: ['HTTPS is faster', 'HTTPS encrypts data in transit', 'HTTP is newer', 'There is no difference'], correct: 1 },
        { id: 3, question: 'What is doxxing?', options: ['Creating documents', 'Publicly revealing someone\'s private information', 'A type of coding', 'Organizing files'], correct: 1 },
        { id: 4, question: 'Which of these is an indicator of a deepfake video?', options: ['High resolution', 'Unnatural eye blinking or facial movements', 'Good audio quality', 'Professional lighting'], correct: 1 },
        { id: 5, question: 'What is end-to-end encryption?', options: ['Encrypting the first and last message only', 'Only the communicating parties can read the messages', 'A type of file format', 'Encrypting your hard drive'], correct: 1 },
        { id: 6, question: 'What is catfishing?', options: ['Fishing for catfish', 'Creating a fake online identity to deceive others', 'A type of phishing', 'A social media trend'], correct: 1 },
        { id: 7, question: 'What is the GDPR?', options: ['A gaming protocol', 'European data protection regulation', 'A social media platform', 'A type of firewall'], correct: 1 },
        { id: 8, question: 'What is a zero-day vulnerability?', options: ['A bug that exists for zero days', 'An unknown software flaw that has no patch yet', 'A computer that crashed on day zero', 'A security feature'], correct: 1 },
        { id: 9, question: 'Which technique do attackers use in spear phishing?', options: ['Random mass emails', 'Personalized targeted emails using victim\'s information', 'Phone calls only', 'Physical mail'], correct: 1 },
        { id: 10, question: 'What is the principle of least privilege?', options: ['Using the least expensive software', 'Giving users only the minimum access they need', 'Having the fewest passwords', 'Using the simplest password'], correct: 1 },
    ],
};
const BADGES = [
    { id: 'cyber_rookie', name: 'Cyber Rookie', description: 'Complete your first quiz', icon: '🌟', requirement: 'first_quiz' },
    { id: 'safety_scholar', name: 'Safety Scholar', description: 'Score 80%+ on easy quiz', icon: '📚', requirement: 'easy_80' },
    { id: 'threat_hunter', name: 'Threat Hunter', description: 'Score 80%+ on medium quiz', icon: '🔍', requirement: 'medium_80' },
    { id: 'cyber_guardian', name: 'Cyber Guardian', description: 'Score 80%+ on hard quiz', icon: '🛡️', requirement: 'hard_80' },
    { id: 'perfect_score', name: 'Perfect Score', description: 'Get 100% on any quiz', icon: '💎', requirement: 'perfect' },
    { id: 'lesson_learner', name: 'Lesson Learner', description: 'Complete 3 lessons', icon: '📖', requirement: 'lessons_3' },
    { id: 'knowledge_seeker', name: 'Knowledge Seeker', description: 'Complete all lessons', icon: '🎓', requirement: 'lessons_all' },
    { id: 'quiz_master', name: 'Quiz Master', description: 'Complete 5 quizzes', icon: '🏆', requirement: 'quizzes_5' },
    { id: 'streak_keeper', name: 'Streak Keeper', description: '3-day learning streak', icon: '🔥', requirement: 'streak_3' },
    { id: 'digital_champion', name: 'Digital Champion', description: 'Earn all other badges', icon: '👑', requirement: 'all_badges' },
];
const router = (0, express_1.Router)();
/** GET /api/learning/lessons */
router.get('/lessons', (_req, res) => {
    res.json({ success: true, data: LESSONS });
});
/** GET /api/learning/lessons/:id */
router.get('/lessons/:id', (req, res) => {
    const lesson = LESSONS.find(l => l.id === req.params.id);
    if (!lesson) {
        res.status(404).json({ success: false, error: { message: 'Lesson not found', code: 'NOT_FOUND', statusCode: 404 } });
        return;
    }
    res.json({ success: true, data: lesson });
});
/** GET /api/learning/quiz */
router.get('/quiz', (req, res) => {
    const difficulty = req.query.difficulty || 'easy';
    const questions = QUIZ_QUESTIONS[difficulty] || QUIZ_QUESTIONS.easy;
    // Send without correct answers
    const sanitized = questions.map(q => ({ id: q.id, question: q.question, options: q.options }));
    res.json({ success: true, data: { difficulty, questions: sanitized, totalQuestions: sanitized.length } });
});
/** POST /api/learning/quiz/submit */
router.post('/quiz/submit', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const { difficulty, answers } = req.body;
        const questions = QUIZ_QUESTIONS[difficulty] || QUIZ_QUESTIONS.easy;
        let correct = 0;
        const results = answers.map((a) => {
            const q = questions.find((qq) => qq.id === a.questionId);
            const isCorrect = q && a.answer === q.correct;
            if (isCorrect)
                correct++;
            return { questionId: a.questionId, isCorrect, correctAnswer: q?.correct };
        });
        const score = Math.round((correct / questions.length) * 100);
        const earnedBadges = [];
        // Check badge eligibility
        const pastQuizzes = await Quiz_js_1.default.countDocuments({ user: req.user.id });
        if (pastQuizzes === 0)
            earnedBadges.push('cyber_rookie');
        if (score >= 80 && difficulty === 'easy')
            earnedBadges.push('safety_scholar');
        if (score >= 80 && difficulty === 'medium')
            earnedBadges.push('threat_hunter');
        if (score >= 80 && difficulty === 'hard')
            earnedBadges.push('cyber_guardian');
        if (score === 100)
            earnedBadges.push('perfect_score');
        if (pastQuizzes + 1 >= 5)
            earnedBadges.push('quiz_master');
        await Quiz_js_1.default.create({
            user: req.user.id, difficulty, questions: results,
            score, totalQuestions: questions.length, correctAnswers: correct,
            badgesEarned: earnedBadges, completedAt: new Date(),
        });
        res.json({ success: true, data: { score, correct, total: questions.length, results, earnedBadges, badges: earnedBadges.map(id => BADGES.find(b => b.id === id)) } });
    }
    catch (error) {
        next(error);
    }
});
/** GET /api/learning/progress */
router.get('/progress', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const quizzes = await Quiz_js_1.default.find({ user: req.user.id }).sort({ createdAt: -1 });
        const totalQuizzes = quizzes.length;
        const avgScore = totalQuizzes > 0 ? Math.round(quizzes.reduce((s, q) => s + q.score, 0) / totalQuizzes) : 0;
        const bestScore = totalQuizzes > 0 ? Math.max(...quizzes.map(q => q.score)) : 0;
        res.json({ success: true, data: { totalQuizzes, averageScore: avgScore, bestScore, recentQuizzes: quizzes.slice(0, 5) } });
    }
    catch (error) {
        next(error);
    }
});
/** GET /api/learning/badges */
router.get('/badges', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const quizzes = await Quiz_js_1.default.find({ user: req.user.id });
        const earned = new Set(quizzes.flatMap(q => q.badgesEarned || []));
        const badgesWithStatus = BADGES.map(b => ({ ...b, earned: earned.has(b.id) }));
        res.json({ success: true, data: badgesWithStatus });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=learning.js.map