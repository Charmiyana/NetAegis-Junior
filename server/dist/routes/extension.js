"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const aiEngine_js_1 = require("../services/aiEngine.js");
const riskEngine_js_1 = require("../services/riskEngine.js");
const Threat_js_1 = __importDefault(require("../models/Threat.js"));
const Alert_js_1 = __importDefault(require("../models/Alert.js"));
const router = (0, express_1.Router)();
/** POST /api/extension/scan — Scan message from extension */
router.post('/scan', async (req, res, next) => {
    try {
        const { text, platform, url } = req.body;
        if (!text) {
            res.status(400).json({ success: false, error: { message: 'Text is required', code: 'MISSING_TEXT', statusCode: 400 } });
            return;
        }
        const analysis = await aiEngine_js_1.aiEngine.analyzeText(text);
        const risk = riskEngine_js_1.riskEngine.assessRisk(analysis);
        // Store if concerning
        if (analysis.overallScore >= 30) {
            await Threat_js_1.default.create({
                analyzedText: text.substring(0, 1000), source: 'extension', platform: platform || 'unknown',
                threatTypes: analysis.threatTypes, overallScore: analysis.overallScore, riskLevel: analysis.riskLevel,
                aiAnalysis: { categories: analysis.threatTypes, confidence: analysis.confidence, evidence: analysis.evidence, explanation: analysis.explanation },
            });
        }
        res.json({
            success: true,
            data: {
                threatTypes: analysis.threatTypes, overallScore: analysis.overallScore, riskLevel: analysis.riskLevel,
                confidence: analysis.confidence, explanation: analysis.explanation, recommendations: risk.recommendations,
                shouldHighlight: analysis.overallScore >= 40, highlightLevel: analysis.riskLevel,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/** POST /api/extension/report — Report incident */
router.post('/report', async (req, res, next) => {
    try {
        const { text, platform, threatType, url } = req.body;
        const alert = await Alert_js_1.default.create({
            threatType: threatType || 'unknown', severity: 'moderate', riskScore: 60,
            platform: platform || 'unknown', message: text?.substring(0, 500) || 'Reported from extension',
            aiExplanation: 'Manually reported from NetAegis Junior Guardian extension', status: 'active',
            evidence: [{ text: text?.substring(0, 200), category: 'user_report', severity: 'moderate' }],
            recommendations: ['Review the reported content', 'Monitor future interactions'],
        });
        res.json({ success: true, data: { alertId: alert._id, message: 'Incident reported successfully' } });
    }
    catch (error) {
        next(error);
    }
});
/** POST /api/extension/batch-scan — Batch scan messages */
router.post('/batch-scan', async (req, res, next) => {
    try {
        const { messages } = req.body;
        if (!Array.isArray(messages)) {
            res.status(400).json({ success: false, error: { message: 'Messages array is required', code: 'INVALID_INPUT', statusCode: 400 } });
            return;
        }
        const results = await Promise.all(messages.slice(0, 10).map(async (msg) => {
            const analysis = await aiEngine_js_1.aiEngine.analyzeText(msg.text || '');
            return { text: (msg.text || '').substring(0, 100), platform: msg.platform, ...analysis };
        }));
        res.json({ success: true, data: { results, scannedCount: results.length } });
    }
    catch (error) {
        next(error);
    }
});
/** GET /api/extension/status */
router.get('/status', (_req, res) => {
    res.json({ success: true, data: { status: 'connected', version: '1.0.0', aiEngine: 'active' } });
});
exports.default = router;
//# sourceMappingURL=extension.js.map