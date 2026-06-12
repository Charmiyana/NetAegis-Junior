import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/auth.js';
import { aiEngine } from '../services/aiEngine.js';
import { riskEngine } from '../services/riskEngine.js';
import Threat from '../models/Threat.js';
import multer from 'multer';
import path from 'path';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|mp3|wav|ogg|webm/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    cb(null, ext || mime);
  },
});

const router = Router();

/** POST /api/analysis/screenshot */
router.post('/screenshot', authenticate, upload.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) { res.status(400).json({ success: false, error: { message: 'Image file is required', code: 'MISSING_FILE', statusCode: 400 } }); return; }
    const base64 = req.file.buffer.toString('base64');
    const analysis = await aiEngine.analyzeImage(base64);
    const risk = riskEngine.assessRisk(analysis);
    await Threat.create({ analyzedText: '[Screenshot Analysis]', source: 'upload', platform: 'screenshot', threatTypes: analysis.threatTypes, overallScore: analysis.overallScore, riskLevel: analysis.riskLevel, aiAnalysis: { categories: analysis.threatTypes, confidence: analysis.confidence, evidence: analysis.evidence, explanation: analysis.explanation }, analyzedBy: (req as any).user.id });
    res.json({ success: true, data: { threats: analysis.threatTypes, overallScore: analysis.overallScore, riskLevel: analysis.riskLevel, confidence: analysis.confidence, explanation: analysis.explanation, recommendations: risk.recommendations, evidence: analysis.evidence } });
  } catch (error) { next(error); }
});

/** POST /api/analysis/voice */
router.post('/voice', authenticate, upload.single('file'), async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) { res.status(400).json({ success: false, error: { message: 'Audio file is required', code: 'MISSING_FILE', statusCode: 400 } }); return; }
    // Mock voice analysis - in production would use speech-to-text then AI analysis
    const mockAnalysis = { threatTypes: ['potential_harassment'], overallScore: 35, riskLevel: 'low' as const, confidence: 0.6, evidence: [{ text: 'Audio content analyzed', category: 'voice_analysis', severity: 'low' }], explanation: 'Voice message analyzed. Low-level concerns detected in tone and content patterns. Continued monitoring recommended.', recommendations: ['Monitor future voice messages', 'Discuss online communication safety'] };
    await Threat.create({ analyzedText: '[Voice Analysis]', source: 'upload', platform: 'voice', threatTypes: mockAnalysis.threatTypes, overallScore: mockAnalysis.overallScore, riskLevel: mockAnalysis.riskLevel, aiAnalysis: { categories: mockAnalysis.threatTypes, confidence: mockAnalysis.confidence, evidence: mockAnalysis.evidence, explanation: mockAnalysis.explanation }, analyzedBy: (req as any).user.id });
    res.json({ success: true, data: mockAnalysis });
  } catch (error) { next(error); }
});

/** POST /api/analysis/text */
router.post('/text', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { text } = req.body;
    if (!text) { res.status(400).json({ success: false, error: { message: 'Text is required', code: 'MISSING_TEXT', statusCode: 400 } }); return; }
    const analysis = await aiEngine.analyzeText(text);
    const risk = riskEngine.assessRisk(analysis);
    res.json({ success: true, data: { ...analysis, recommendations: risk.recommendations } });
  } catch (error) { next(error); }
});

export default router;
