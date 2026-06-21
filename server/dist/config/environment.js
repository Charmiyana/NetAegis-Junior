"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
/**
 * Centralized environment configuration for NetAegis Junior.
 * All environment variables are loaded from process.env with sensible defaults.
 */
exports.env = {
    /** Server port */
    PORT: parseInt(process.env.PORT || '5000', 10),
    /** MongoDB connection URI */
    MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/netaegis-junior',
    /** Secret used to sign access JWTs */
    JWT_SECRET: process.env.JWT_SECRET || 'netaegis-junior-jwt-secret-change-in-production',
    /** Secret used to sign refresh JWTs */
    JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'netaegis-junior-jwt-refresh-secret-change-in-production',
    /** Access token expiry (e.g. '15m', '1h') */
    JWT_EXPIRE: process.env.JWT_EXPIRE || '15m',
    /** Refresh token expiry (e.g. '7d', '30d') */
    JWT_REFRESH_EXPIRE: process.env.JWT_REFRESH_EXPIRE || '7d',
    /** OpenAI API key – when absent the mock AI engine is used */
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || '',
    /** Twilio credentials for SMS notifications */
    TWILIO_SID: process.env.TWILIO_SID || '',
    TWILIO_AUTH_TOKEN: process.env.TWILIO_AUTH_TOKEN || '',
    TWILIO_PHONE: process.env.TWILIO_PHONE || '',
    /** SMTP credentials for email notifications */
    SMTP_HOST: process.env.SMTP_HOST || '',
    SMTP_PORT: parseInt(process.env.SMTP_PORT || '587', 10),
    SMTP_USER: process.env.SMTP_USER || '',
    SMTP_PASS: process.env.SMTP_PASS || '',
    /** Frontend URL (used for CORS and email links) */
    CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
    /** Current runtime environment */
    NODE_ENV: (process.env.NODE_ENV || 'development'),
    /** Helper booleans */
    get isProduction() {
        return this.NODE_ENV === 'production';
    },
    get isDevelopment() {
        return this.NODE_ENV === 'development';
    },
    get isTest() {
        return this.NODE_ENV === 'test';
    },
    get hasOpenAI() {
        return !!this.OPENAI_API_KEY;
    },
    get hasEmail() {
        return !!(this.SMTP_HOST && this.SMTP_USER);
    },
    get hasTwilio() {
        return !!(this.TWILIO_SID && this.TWILIO_AUTH_TOKEN);
    },
};
exports.default = exports.env;
//# sourceMappingURL=environment.js.map