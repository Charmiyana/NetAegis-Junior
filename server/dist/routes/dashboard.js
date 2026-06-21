"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_js_1 = require("../middleware/auth.js");
const Alert_js_1 = __importDefault(require("../models/Alert.js"));
const Threat_js_1 = __importDefault(require("../models/Threat.js"));
const Child_js_1 = __importDefault(require("../models/Child.js"));
const router = (0, express_1.Router)();
/** GET /api/dashboard/parent */
router.get('/parent', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const threatsToday = await Threat_js_1.default.countDocuments({ analyzedBy: userId, createdAt: { $gte: today } });
        const activeAlerts = await Alert_js_1.default.countDocuments({ parent: userId, status: 'active' });
        const children = await Child_js_1.default.find({ parent: userId });
        const totalThreats = await Threat_js_1.default.countDocuments({ analyzedBy: userId });
        // Calculate overall risk
        const recentThreats = await Threat_js_1.default.find({ analyzedBy: userId }).sort({ createdAt: -1 }).limit(20);
        const avgScore = recentThreats.length > 0 ? recentThreats.reduce((s, t) => s + t.overallScore, 0) / recentThreats.length : 0;
        const overallRiskLevel = avgScore >= 80 ? 'critical' : avgScore >= 60 ? 'high' : avgScore >= 40 ? 'moderate' : avgScore >= 20 ? 'low' : 'safe';
        // Weekly trends
        const weeklyTrends = [];
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            d.setHours(0, 0, 0, 0);
            const next = new Date(d);
            next.setDate(next.getDate() + 1);
            const count = await Threat_js_1.default.countDocuments({ analyzedBy: userId, createdAt: { $gte: d, $lt: next } });
            weeklyTrends.push({ day: dayNames[d.getDay()], threats: count, date: d.toISOString().split('T')[0] });
        }
        // Platform breakdown
        const platformAgg = await Threat_js_1.default.aggregate([
            { $match: { analyzedBy: userId } },
            { $group: { _id: '$platform', count: { $sum: 1 }, avgScore: { $avg: '$overallScore' } } },
            { $sort: { count: -1 } }
        ]);
        const platformBreakdown = platformAgg.map(p => ({ platform: p._id || 'unknown', count: p.count, avgScore: Math.round(p.avgScore) }));
        // Recent activity
        const recentActivity = await Alert_js_1.default.find({ parent: userId }).sort({ createdAt: -1 }).limit(10).populate('child', 'name');
        // Children safety scores
        const childrenSafety = children.map(c => ({
            id: c._id, name: c.name, age: c.age, safetyScore: c.safetyScore || 85,
            riskLevel: c.riskLevel || 'safe', totalThreats: c.totalThreats || 0, activeAlerts: c.activeAlerts || 0,
        }));
        res.json({
            success: true,
            data: {
                threatsToday, activeAlerts, overallRiskLevel, protectedDevices: children.length * 2 || 2,
                totalThreats, weeklyTrends, platformBreakdown, recentActivity, childrenSafety,
                safetyScore: Math.max(0, 100 - Math.round(avgScore)),
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/** GET /api/dashboard/teacher */
router.get('/teacher', auth_js_1.authenticate, async (req, res, next) => {
    try {
        // Anonymous aggregated data for teachers
        const totalThreats = await Threat_js_1.default.countDocuments();
        const totalAlerts = await Alert_js_1.default.countDocuments();
        const criticalAlerts = await Alert_js_1.default.countDocuments({ severity: 'critical' });
        const safetyIndex = totalThreats === 0 ? 95 : Math.max(20, 95 - Math.min(75, totalThreats * 2));
        const threatTrends = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            d.setHours(0, 0, 0, 0);
            const next = new Date(d);
            next.setDate(next.getDate() + 1);
            const count = await Threat_js_1.default.countDocuments({ createdAt: { $gte: d, $lt: next } });
            threatTrends.push({ day: d.toISOString().split('T')[0], count });
        }
        const typeAgg = await Threat_js_1.default.aggregate([{ $unwind: '$threatTypes' }, { $group: { _id: '$threatTypes', count: { $sum: 1 } } }, { $sort: { count: -1 } }]);
        const recommendations = [
            'Conduct a cyberbullying awareness session this week',
            'Share phishing identification tips with students',
            'Encourage open dialogue about online experiences',
            'Review social media safety guidelines with classes',
            'Organize a digital citizenship workshop',
        ];
        res.json({
            success: true,
            data: {
                safetyIndex, totalThreats, totalAlerts, criticalAlerts, threatTrends,
                threatTypes: typeAgg.map(t => ({ type: t._id, count: t.count })),
                recommendations: recommendations.slice(0, 3),
                classReports: [
                    { className: 'Grade 6-A', riskLevel: 'low', incidents: 2 },
                    { className: 'Grade 7-B', riskLevel: 'moderate', incidents: 5 },
                    { className: 'Grade 8-A', riskLevel: 'low', incidents: 1 },
                    { className: 'Grade 9-C', riskLevel: 'safe', incidents: 0 },
                ],
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/** GET /api/dashboard/parent/export */
router.get('/parent/export', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const threats = await Threat_js_1.default.find({ analyzedBy: userId }).sort({ createdAt: -1 }).limit(100);
        const alerts = await Alert_js_1.default.find({ parent: userId }).sort({ createdAt: -1 }).limit(100);
        res.json({ success: true, data: { exportDate: new Date().toISOString(), threats, alerts } });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=dashboard.js.map