"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const auth_js_1 = require("../middleware/auth.js");
const Alert_js_1 = __importDefault(require("../models/Alert.js"));
const router = (0, express_1.Router)();
/** GET /api/alerts — List alerts with filters */
router.get('/', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const query = { parent: req.user.id };
        if (req.query.severity)
            query.severity = req.query.severity;
        if (req.query.status)
            query.status = req.query.status;
        if (req.query.childId)
            query.child = req.query.childId;
        const total = await Alert_js_1.default.countDocuments(query);
        const alerts = await Alert_js_1.default.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('child', 'name');
        res.json({ success: true, data: { alerts, total, page, pages: Math.ceil(total / limit) } });
    }
    catch (error) {
        next(error);
    }
});
/** GET /api/alerts/stats */
router.get('/stats', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const userId = req.user.id;
        const total = await Alert_js_1.default.countDocuments({ parent: userId });
        const active = await Alert_js_1.default.countDocuments({ parent: userId, status: 'active' });
        const critical = await Alert_js_1.default.countDocuments({ parent: userId, severity: 'critical' });
        const high = await Alert_js_1.default.countDocuments({ parent: userId, severity: 'high' });
        const resolved = await Alert_js_1.default.countDocuments({ parent: userId, status: 'resolved' });
        res.json({ success: true, data: { total, active, critical, high, resolved } });
    }
    catch (error) {
        next(error);
    }
});
/** GET /api/alerts/:id */
router.get('/:id', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const alert = await Alert_js_1.default.findById(req.params.id).populate('child', 'name');
        if (!alert) {
            res.status(404).json({ success: false, error: { message: 'Alert not found', code: 'NOT_FOUND', statusCode: 404 } });
            return;
        }
        res.json({ success: true, data: alert });
    }
    catch (error) {
        next(error);
    }
});
/** PUT /api/alerts/:id/resolve */
router.put('/:id/resolve', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const alert = await Alert_js_1.default.findByIdAndUpdate(req.params.id, { status: 'resolved', resolvedAt: new Date(), resolvedBy: req.user.id, $set: { 'notes': req.body.notes || '' } }, { new: true });
        if (!alert) {
            res.status(404).json({ success: false, error: { message: 'Alert not found', code: 'NOT_FOUND', statusCode: 404 } });
            return;
        }
        res.json({ success: true, data: alert });
    }
    catch (error) {
        next(error);
    }
});
/** PUT /api/alerts/:id/dismiss */
router.put('/:id/dismiss', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const alert = await Alert_js_1.default.findByIdAndUpdate(req.params.id, { status: 'dismissed' }, { new: true });
        if (!alert) {
            res.status(404).json({ success: false, error: { message: 'Alert not found', code: 'NOT_FOUND', statusCode: 404 } });
            return;
        }
        res.json({ success: true, data: alert });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=alerts.js.map