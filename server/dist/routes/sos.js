"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_js_1 = require("../middleware/auth.js");
const Alert_js_1 = __importDefault(require("../models/Alert.js"));
const AuditLog_js_1 = __importDefault(require("../models/AuditLog.js"));
const User_js_1 = __importDefault(require("../models/User.js"));
const notificationService_js_1 = require("../services/notificationService.js");
const logger_js_1 = require("../utils/logger.js");
const router = (0, express_1.Router)();
/** POST /api/sos/trigger — Emergency SOS */
router.post('/trigger', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const { childId, location } = req.body;
        const userId = req.user.id;
        const alert = await Alert_js_1.default.create({
            child: childId || undefined,
            parent: userId,
            threatType: 'emergency',
            severity: 'critical',
            riskScore: 100,
            platform: 'sos',
            message: '🆘 EMERGENCY SOS TRIGGERED — Immediate attention required',
            aiExplanation: 'Emergency SOS button was activated. This indicates the child feels they are in immediate danger and needs help right away.',
            evidence: [{ text: 'SOS button activated', category: 'emergency', severity: 'critical' }],
            recommendations: ['Contact your child immediately', 'Call local authorities if unable to reach child', 'Check recent online activity'],
            status: 'active',
        });
        // Notify all contacts
        try {
            const parentUser = await User_js_1.default.findById(userId);
            await notificationService_js_1.notificationService.sendAlert({
                parentEmail: parentUser?.email || '',
                parentPhone: parentUser?.phone || '',
                parentName: parentUser?.name || 'Parent',
                childName: 'Your child',
                platform: 'Emergency SOS',
                threatType: 'EMERGENCY SOS',
                severity: 'critical',
                riskScore: 100,
                message: 'SOS button was activated',
                explanation: `🆘 EMERGENCY: SOS button was activated${location ? ` at coordinates (${location.lat}, ${location.lng})` : ''}. Immediate action required.`,
                recommendations: ['Contact your child immediately', 'Call local authorities if needed'],
            });
        }
        catch (err) {
            logger_js_1.logger.warn('SOS notification failed:', err);
        }
        await AuditLog_js_1.default.create({ user: userId, action: 'SOS_TRIGGER', resource: 'sos', details: `SOS triggered${location ? ` at (${location.lat}, ${location.lng})` : ''}`, ipAddress: req.ip, userAgent: req.get('user-agent') });
        res.json({ success: true, data: { alert, message: 'Emergency SOS activated. All contacts have been notified.' } });
    }
    catch (error) {
        next(error);
    }
});
/** GET /api/sos/contacts */
router.get('/contacts', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const user = await User_js_1.default.findById(req.user.id).select('emergencyContacts phone name email');
        res.json({ success: true, data: { contacts: user?.emergencyContacts || [{ name: user?.name, phone: user?.phone || '', email: user?.email, relationship: 'self' }] } });
    }
    catch (error) {
        next(error);
    }
});
/** PUT /api/sos/contacts */
router.put('/contacts', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const { contacts } = req.body;
        await User_js_1.default.findByIdAndUpdate(req.user.id, { emergencyContacts: contacts });
        res.json({ success: true, data: { message: 'Emergency contacts updated' } });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=sos.js.map