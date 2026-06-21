"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_js_1 = require("../middleware/auth.js");
const Threat_js_1 = __importDefault(require("../models/Threat.js"));
const Alert_js_1 = __importDefault(require("../models/Alert.js"));
const aiEngine_js_1 = require("../services/aiEngine.js");
const riskEngine_js_1 = require("../services/riskEngine.js");
const notificationService_js_1 = require("../services/notificationService.js");
const logger_js_1 = require("../utils/logger.js");
const router = (0, express_1.Router)();
/** POST /api/threats/analyze — Analyze text for threats */
router.post('/analyze', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const { text, platform, childId } = req.body;
        if (!text) {
            res.status(400).json({ success: false, error: { message: 'Text is required', code: 'MISSING_TEXT', statusCode: 400 } });
            return;
        }
        const analysis = await aiEngine_js_1.aiEngine.analyzeText(text);
        const risk = riskEngine_js_1.riskEngine.assessRisk(analysis);
        const threat = await Threat_js_1.default.create({
            analyzedText: text,
            source: 'manual',
            platform: platform || 'unknown',
            threatTypes: analysis.threatTypes,
            overallScore: analysis.overallScore,
            riskLevel: analysis.riskLevel,
            aiAnalysis: {
                categories: analysis.threatTypes,
                confidence: analysis.confidence,
                evidence: analysis.evidence,
                explanation: analysis.explanation,
            },
            child: childId || undefined,
            analyzedBy: req.user.id,
        });
        // Create alert if high/critical risk
        if (analysis.riskLevel === 'high' || analysis.riskLevel === 'critical') {
            const alert = await Alert_js_1.default.create({
                child: childId || undefined,
                parent: req.user.id,
                threatType: analysis.threatTypes[0] || 'unknown',
                severity: analysis.riskLevel,
                riskScore: analysis.overallScore,
                platform: platform || 'unknown',
                message: text.substring(0, 500),
                aiExplanation: analysis.explanation,
                evidence: analysis.evidence,
                recommendations: risk.recommendations,
                status: 'active',
            });
            // Send notifications
            try {
                const user = await Promise.resolve().then(() => __importStar(require('../models/User.js'))).then(m => m.default.findById(req.user.id));
                if (childId) {
                    const child = await Promise.resolve().then(() => __importStar(require('../models/Child.js'))).then(m => m.default.findById(childId));
                    if (child) {
                        child.totalThreats += 1;
                        child.activeAlerts += 1;
                        await child.save();
                    }
                }
                await notificationService_js_1.notificationService.sendAlert({
                    parentEmail: user?.email || '',
                    parentPhone: user?.phone || '',
                    parentName: user?.name || 'Parent',
                    childName: 'Your child',
                    platform: platform || 'Unknown',
                    threatType: analysis.threatTypes[0] || 'Threat',
                    severity: analysis.riskLevel,
                    riskScore: analysis.overallScore,
                    message: text.substring(0, 100),
                    explanation: analysis.explanation,
                    recommendations: risk.recommendations,
                });
            }
            catch (err) {
                logger_js_1.logger.warn('Notification failed (non-critical):', err);
            }
        }
        res.json({
            success: true,
            data: {
                id: threat._id,
                threatTypes: analysis.threatTypes,
                overallScore: analysis.overallScore,
                riskLevel: analysis.riskLevel,
                confidence: analysis.confidence,
                evidence: analysis.evidence,
                explanation: analysis.explanation,
                recommendations: risk.recommendations,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/** POST /api/threats/simulate — Simulate a threat (Demo Mode) */
router.post('/simulate', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const { type } = req.body; // 'phishing' | 'malware' | 'unsafe_website'
        const userId = req.user.id;
        const ChildModel = (await Promise.resolve().then(() => __importStar(require('../models/Child.js')))).default;
        const UserModel = (await Promise.resolve().then(() => __importStar(require('../models/User.js')))).default;
        let childProfile = await ChildModel.findOne({ userAccount: userId });
        let parentId = null;
        if (!childProfile) {
            childProfile = await ChildModel.findOne({ parent: userId });
            parentId = userId;
        }
        else {
            parentId = childProfile.parent;
        }
        if (!childProfile || !parentId) {
            res.status(404).json({ success: false, error: { message: 'Child profile or parent not found', code: 'NOT_FOUND', statusCode: 404 } });
            return;
        }
        let threatType = '';
        let url = '';
        let severity = 'high';
        if (type === 'phishing') {
            threatType = 'Phishing Attempt';
            url = 'http://login-verify-security.com/secure';
            severity = 'critical';
        }
        else if (type === 'malware') {
            threatType = 'Malware Download';
            url = 'http://free-games-download.net/install.exe';
            severity = 'high';
        }
        else {
            threatType = 'Unsafe Website';
            url = 'http://unsecured-gambling-site.com';
            severity = 'moderate';
        }
        const threat = await Threat_js_1.default.create({
            analyzedText: `Simulated ${threatType} at ${url}`,
            source: 'manual',
            platform: url,
            threatTypes: [threatType],
            overallScore: 90,
            riskLevel: severity,
            aiAnalysis: {
                categories: { [threatType]: 90 },
                confidence: 100,
                evidence: ['Simulated by user'],
                explanation: `A simulated ${threatType.toLowerCase()} was detected.`,
                recommendations: ['Review activity and discuss safe browsing practices.'],
            },
            child: childProfile._id,
            analyzedBy: userId,
        });
        const alert = await Alert_js_1.default.create({
            child: childProfile._id,
            parent: parentId,
            threatType: threatType,
            severity: severity,
            riskScore: 90,
            platform: url,
            message: `Simulated ${threatType} at ${url}`,
            aiExplanation: `A simulated ${threatType.toLowerCase()} was detected.`,
            evidence: ['Simulated by user'],
            recommendations: ['Review activity and discuss safe browsing practices.'],
            status: 'active',
        });
        childProfile.totalThreats += 1;
        childProfile.activeAlerts += 1;
        await childProfile.save();
        const parentUser = await UserModel.findById(parentId);
        if (parentUser) {
            await notificationService_js_1.notificationService.sendAlert({
                parentEmail: parentUser.email,
                parentPhone: parentUser.phone,
                parentName: parentUser.name,
                childName: childProfile.name,
                platform: url,
                threatType: threatType,
                severity: severity,
                riskScore: 90,
                message: `Simulated ${threatType} at ${url}`,
                explanation: `A simulated ${threatType.toLowerCase()} was detected.`,
                recommendations: ['Review activity and discuss safe browsing practices.'],
            });
        }
        res.json({ success: true, data: { threat, alert } });
    }
    catch (error) {
        next(error);
    }
});
/** GET /api/threats/stats — Threat statistics */
router.get('/stats', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const threats = await Threat_js_1.default.find({ analyzedBy: userId });
        const byType = {};
        const byRisk = {};
        let totalScore = 0;
        threats.forEach((t) => {
            t.threatTypes.forEach((type) => { byType[type] = (byType[type] || 0) + 1; });
            byRisk[t.riskLevel] = (byRisk[t.riskLevel] || 0) + 1;
            totalScore += t.overallScore;
        });
        // Weekly trend (last 7 days)
        const weeklyTrend = [];
        for (let i = 6; i >= 0; i--) {
            const dayStart = new Date();
            dayStart.setDate(dayStart.getDate() - i);
            dayStart.setHours(0, 0, 0, 0);
            const dayEnd = new Date(dayStart);
            dayEnd.setDate(dayEnd.getDate() + 1);
            const count = threats.filter(t => { const d = new Date(t.createdAt); return d >= dayStart && d < dayEnd; }).length;
            weeklyTrend.push(count);
        }
        res.json({
            success: true,
            data: {
                totalThreats: threats.length,
                byType, byRisk,
                averageScore: threats.length > 0 ? Math.round(totalScore / threats.length) : 0,
                weeklyTrend,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/** GET /api/threats/history — Paginated threat history */
router.get('/history', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const userId = req.user.id;
        const query = { analyzedBy: userId };
        if (req.query.riskLevel)
            query.riskLevel = req.query.riskLevel;
        if (req.query.childId)
            query.child = req.query.childId;
        const total = await Threat_js_1.default.countDocuments(query);
        const threats = await Threat_js_1.default.find(query)
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit)
            .populate('child', 'name');
        res.json({ success: true, data: { threats, total, page, pages: Math.ceil(total / limit) } });
    }
    catch (error) {
        next(error);
    }
});
/** GET /api/threats/:id — Single threat detail */
router.get('/:id', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const threat = await Threat_js_1.default.findById(req.params.id).populate('child', 'name');
        if (!threat) {
            res.status(404).json({ success: false, error: { message: 'Threat not found', code: 'NOT_FOUND', statusCode: 404 } });
            return;
        }
        res.json({ success: true, data: threat });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=threats.js.map