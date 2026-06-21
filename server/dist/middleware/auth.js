"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticate = authenticate;
exports.authorize = authorize;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const environment_1 = require("../config/environment");
const User_1 = __importDefault(require("../models/User"));
const logger_1 = require("../utils/logger");
/* ------------------------------------------------------------------ */
/*  authenticate – verify Bearer token and attach user to req          */
/* ------------------------------------------------------------------ */
/**
 * Middleware that verifies the JWT access token from the `Authorization`
 * header and attaches the corresponding user document to `req.user`.
 */
async function authenticate(req, res, next) {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                message: 'Access denied. No token provided.',
            });
            return;
        }
        const token = authHeader.split(' ')[1];
        if (!token) {
            res.status(401).json({
                success: false,
                message: 'Access denied. Malformed authorization header.',
            });
            return;
        }
        const decoded = jsonwebtoken_1.default.verify(token, environment_1.env.JWT_SECRET);
        const user = await User_1.default.findById(decoded.id).select('-password -refreshTokens');
        if (!user) {
            res.status(401).json({
                success: false,
                message: 'User belonging to this token no longer exists.',
            });
            return;
        }
        if (!user.isActive) {
            res.status(401).json({
                success: false,
                message: 'This account has been deactivated.',
            });
            return;
        }
        req.user = user;
        next();
    }
    catch (err) {
        const error = err;
        logger_1.logger.warn(`Auth middleware error: ${error.message}`);
        if (error.name === 'TokenExpiredError') {
            res.status(401).json({
                success: false,
                message: 'Token has expired. Please refresh your token.',
                code: 'TOKEN_EXPIRED',
            });
            return;
        }
        if (error.name === 'JsonWebTokenError') {
            res.status(401).json({
                success: false,
                message: 'Invalid token.',
                code: 'INVALID_TOKEN',
            });
            return;
        }
        res.status(500).json({
            success: false,
            message: 'Internal server error during authentication.',
        });
    }
}
/**
 * Factory that returns middleware enforcing role-based access.
 *
 * @example
 * ```ts
 * router.get('/admin-only', authenticate, authorize('admin'), handler);
 * ```
 */
function authorize(...roles) {
    return (req, res, next) => {
        if (!req.user) {
            res.status(401).json({
                success: false,
                message: 'Authentication required.',
            });
            return;
        }
        if (!roles.includes(req.user.role)) {
            res.status(403).json({
                success: false,
                message: `Role '${req.user.role}' is not authorized to access this resource.`,
            });
            return;
        }
        next();
    };
}
exports.default = { authenticate, authorize };
//# sourceMappingURL=auth.js.map