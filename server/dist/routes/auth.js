"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const User_js_1 = __importDefault(require("../models/User.js"));
const Child_js_1 = __importDefault(require("../models/Child.js"));
const AuditLog_js_1 = __importDefault(require("../models/AuditLog.js"));
const auth_js_1 = require("../middleware/auth.js");
const environment_js_1 = require("../config/environment.js");
const logger_js_1 = require("../utils/logger.js");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const router = (0, express_1.Router)();
/** POST /api/auth/register */
router.post('/register', async (req, res, next) => {
    try {
        const { name, email, password, role, phone, parentEmail, age } = req.body;
        if (!name || !email || !password) {
            res.status(400).json({ success: false, error: { message: 'Name, email, and password are required', code: 'MISSING_FIELDS', statusCode: 400 } });
            return;
        }
        if (role === 'child' && !parentEmail) {
            res.status(400).json({ success: false, error: { message: 'Parent email is required for child registration', code: 'MISSING_PARENT_EMAIL', statusCode: 400 } });
            return;
        }
        let parentUser = null;
        if (role === 'child') {
            parentUser = await User_js_1.default.findOne({ email: parentEmail.toLowerCase(), role: 'parent' });
            if (!parentUser) {
                res.status(404).json({ success: false, error: { message: 'Parent account not found. Please ask your parent to register first.', code: 'PARENT_NOT_FOUND', statusCode: 404 } });
                return;
            }
        }
        const existingUser = await User_js_1.default.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            res.status(409).json({ success: false, error: { message: 'Email already registered', code: 'DUPLICATE_EMAIL', statusCode: 409 } });
            return;
        }
        // Create user (password is automatically hashed by User model pre-save hook)
        const user = await User_js_1.default.create({
            name,
            email: email.toLowerCase(),
            password,
            role: role || 'parent',
            parentEmail: role === 'child' ? parentEmail.toLowerCase() : undefined,
            phone: phone || '',
            lastLogin: new Date()
        });
        if (role === 'child' && parentUser) {
            const childProfile = await Child_js_1.default.create({
                name: user.name,
                age: age || 12,
                parent: parentUser._id,
                userAccount: user._id,
                platforms: ['other'],
            });
            parentUser.children.push(childProfile._id);
            await parentUser.save();
        }
        const accessToken = user.generateAuthToken();
        const refreshToken = await user.generateRefreshToken();
        await AuditLog_js_1.default.create({ user: user._id, action: 'REGISTER', resource: 'auth', details: `User registered as ${role || 'parent'}`, ipAddress: req.ip, userAgent: req.get('user-agent') });
        logger_js_1.logger.info(`User registered: ${email}`);
        res.status(201).json({
            success: true,
            data: {
                user: { id: user._id, name: user.name, email: user.email, role: user.role },
                accessToken,
                refreshToken,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/** POST /api/auth/login */
router.post('/login', async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            res.status(400).json({ success: false, error: { message: 'Email and password are required', code: 'MISSING_FIELDS', statusCode: 400 } });
            return;
        }
        const user = await User_js_1.default.findOne({ email: email.toLowerCase() }).select('+password');
        if (!user) {
            res.status(401).json({ success: false, error: { message: 'Invalid credentials', code: 'INVALID_CREDENTIALS', statusCode: 401 } });
            return;
        }
        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            res.status(401).json({ success: false, error: { message: 'Invalid credentials', code: 'INVALID_CREDENTIALS', statusCode: 401 } });
            return;
        }
        user.lastLogin = new Date();
        await user.save();
        const accessToken = user.generateAuthToken();
        const refreshToken = await user.generateRefreshToken();
        await AuditLog_js_1.default.create({ user: user._id, action: 'LOGIN', resource: 'auth', details: 'User logged in', ipAddress: req.ip, userAgent: req.get('user-agent') });
        res.json({
            success: true,
            data: {
                user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
                accessToken,
                refreshToken,
            },
        });
    }
    catch (error) {
        next(error);
    }
});
/** POST /api/auth/refresh */
router.post('/refresh', async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            res.status(400).json({ success: false, error: { message: 'Refresh token is required', code: 'MISSING_TOKEN', statusCode: 400 } });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(refreshToken, environment_js_1.env.JWT_REFRESH_SECRET);
        const user = await User_js_1.default.findById(decoded.id);
        if (!user || !user.refreshTokens?.some((t) => t.token === refreshToken)) {
            res.status(401).json({ success: false, error: { message: 'Invalid refresh token', code: 'INVALID_TOKEN', statusCode: 401 } });
            return;
        }
        user.refreshTokens = user.refreshTokens.filter((t) => t.token !== refreshToken);
        const newAccessToken = user.generateAuthToken();
        const newRefreshToken = await user.generateRefreshToken();
        res.json({ success: true, data: { accessToken: newAccessToken, refreshToken: newRefreshToken } });
    }
    catch (error) {
        res.status(401).json({ success: false, error: { message: 'Invalid or expired refresh token', code: 'INVALID_TOKEN', statusCode: 401 } });
    }
});
/** POST /api/auth/logout */
router.post('/logout', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const { refreshToken } = req.body;
        const user = await User_js_1.default.findById(req.user.id);
        if (user && refreshToken) {
            user.refreshTokens = user.refreshTokens.filter((t) => t.token !== refreshToken);
            await user.save();
        }
        res.json({ success: true, data: { message: 'Logged out successfully' } });
    }
    catch (error) {
        next(error);
    }
});
/** GET /api/auth/me */
router.get('/me', auth_js_1.authenticate, async (req, res, next) => {
    try {
        const user = await User_js_1.default.findById(req.user.id).select('-password -refreshTokens').populate('children');
        if (!user) {
            res.status(404).json({ success: false, error: { message: 'User not found', code: 'NOT_FOUND', statusCode: 404 } });
            return;
        }
        res.json({ success: true, data: { user } });
    }
    catch (error) {
        next(error);
    }
});
exports.default = router;
//# sourceMappingURL=auth.js.map