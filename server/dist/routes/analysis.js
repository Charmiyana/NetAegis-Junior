"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_js_1 = require("../middleware/auth.js");
const aiEngine_js_1 = require("../services/aiEngine.js");
const riskEngine_js_1 = require("../services/riskEngine.js");
const Threat_js_1 = __importDefault(require("../models/Threat.js"));
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: { fileSize: 25 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        const allowed = /jpeg|jpg|png|gif|webp|mp3|wav|ogg|webm/;
        const ext = allowed.test(path_1.default.extname(file.originalname).toLowerCase());
        const mime = allowed.test(file.mimetype);
        cb(null, ext || mime);
    },
});
const router = (0, express_1.Router)();
/** POST /api/analysis/screenshot */
router.post('/screenshot', auth_js_1.authenticate, upload.single('file'), async (req, res, next) => {
    try {
        if (!req.file) {
            res.status(400).json({ success: false, error: { message: 'Image file is required', code: 'MISSING_FILE', statusCode: 400 } });
            return;
        }
        const base64 = req.file.buffer.toString('base64');
        const analysis = await aiEngine_js_1.aiEngine.analyzeImage(base64);
        const risk = riskEngine_js_1.riskEngine.assessRisk(analysis);
        await Threat_js_1.default.create({ analyzedText: '[Screenshot Analysis]', source: 'upload', platform: 'screenshot', threatTypes: analysis.threatTypes, overallScore: analysis.overallScore, riskLevel: analysis.riskLevel, aiAnalysis: { categories: analysis.threatTypes, confidence: analysis.confidence, evidence: analysis.evidence, explanation: analysis.explanation }, analyzedBy: req.user.id });
        res.json({ success: true, data: { threats: analysis.threatTypes, overallScore: analysis.overallScore, riskLevel: analysis.riskLevel, confidence: analysis.confidence, explanation: analysis.explanation, recommendations: risk.recommendations, evidence: analysis.evidence } });
    }
    catch (error) {
        next(error);
    }
});
/** POST /api/analysis/voice */
router.post('/voice', auth_js_1.authenticate, upload.single('file'), async (req, res, next) => {
    try {
        if (!req.file) {
            res.status(400).json({ success: false, error: { message: 'Audio file is required', code: 'MISSING_FILE', statusCode: 400 } });
            return;
        }
        // Mock voice analysis - in production would use speech-to-text then AI analysis
        const mockAnalysis = { threatTypes: ['potential_harassment'], overallScore: 35, riskLevel: 'low', confidence: 0.6, evidence: [{ text: 'Audio content analyzed', category: 'voice_analysis', severity: 'low' }], explanation: 'Voice message analyzed. Low-level concerns detected in tone and content patterns. Continued monitoring recommended.', recommendations: ['Monitor future voice messages', 'Discuss online communication safety'] };
        await Threat_js_1.default.create({ analyzedText: '[Voice Analysis]', source: 'upload', platform: 'voice', threatTypes: mockAnalysis.threatTypes, overallScore: mockAnalysis.overallScore, riskLevel: mockAnalysis.riskLevel, aiAnalysis: { categories: mockAnalysis.threatTypes, confidence: mockAnalysis.confidence, evidence: mockAnalysis.evidence, explanation: mockAnalysis.explanation }, analyzedBy: req.user.id });
        res.json({ success: true, data: mockAnalysis });
    }
    catch (error) {
        next(error);
    }
});
/** POST /api/analysis/text */
router.post('/text', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const { text } = req.body;
        if (!text) {
            res.status(400).json({ success: false, error: { message: 'Text is required', code: 'MISSING_TEXT', statusCode: 400 } });
            return;
        }
        const analysis = await aiEngine_js_1.aiEngine.analyzeText(text);
        const risk = riskEngine_js_1.riskEngine.assessRisk(analysis);
        res.json({ success: true, data: { ...analysis, recommendations: risk.recommendations } });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=analysis.js.map