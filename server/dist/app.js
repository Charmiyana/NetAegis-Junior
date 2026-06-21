"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const database_js_1 = require("./config/database.js");
const environment_js_1 = require("./config/environment.js");
const logger_js_1 = require("./utils/logger.js");
const rateLimiter_js_1 = require("./middleware/rateLimiter.js");
const errorHandler_js_1 = require("./middleware/errorHandler.js");
const auth_js_1 = __importDefault(require("./routes/auth.js"));
const threats_js_1 = __importDefault(require("./routes/threats.js"));
const alerts_js_1 = __importDefault(require("./routes/alerts.js"));
const analysis_js_1 = __importDefault(require("./routes/analysis.js"));
const chatbot_js_1 = __importDefault(require("./routes/chatbot.js"));
const dashboard_js_1 = __importDefault(require("./routes/dashboard.js"));
const sos_js_1 = __importDefault(require("./routes/sos.js"));
const extension_js_1 = __importDefault(require("./routes/extension.js"));
const learning_js_1 = __importDefault(require("./routes/learning.js"));
const app = (0, express_1.default)();
// Security middleware
app.use((0, helmet_1.default)({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use((0, cors_1.default)({ origin: (origin, callback) => callback(null, true), credentials: true, methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'], allowedHeaders: ['Content-Type', 'Authorization'] }));
// Body parsing
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
// Rate limiting
app.use('/api/', rateLimiter_js_1.generalLimiter);
app.use('/api/auth', rateLimiter_js_1.authLimiter);
app.use('/api/analysis', rateLimiter_js_1.analysisLimiter);
app.use('/api/sos', rateLimiter_js_1.sosLimiter);
// Static files
app.use('/uploads', express_1.default.static('uploads'));
// API Routes
app.use('/api/auth', auth_js_1.default);
app.use('/api/threats', threats_js_1.default);
app.use('/api/alerts', alerts_js_1.default);
app.use('/api/analysis', analysis_js_1.default);
app.use('/api/chatbot', chatbot_js_1.default);
app.use('/api/dashboard', dashboard_js_1.default);
app.use('/api/sos', sos_js_1.default);
app.use('/api/extension', extension_js_1.default);
app.use('/api/learning', learning_js_1.default);
// Health check
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString(), version: '1.0.0', environment: environment_js_1.env.NODE_ENV });
});
// Error handler
app.use(errorHandler_js_1.errorHandler);
// Start server
const startServer = async () => {
    try {
        await (0, database_js_1.connectDB)();
        app.listen(environment_js_1.env.PORT, () => {
            logger_js_1.logger.info(`🛡️  NetAegis Junior Server running on port ${environment_js_1.env.PORT}`);
            logger_js_1.logger.info(`📡 Environment: ${environment_js_1.env.NODE_ENV}`);
            logger_js_1.logger.info(`🤖 AI Engine: ${environment_js_1.env.hasOpenAI ? 'OpenAI' : 'Mock (no API key)'}`);
            logger_js_1.logger.info(`📧 Email: ${environment_js_1.env.hasEmail ? 'Configured' : 'Mock mode'}`);
            logger_js_1.logger.info(`📱 SMS: ${environment_js_1.env.hasTwilio ? 'Configured' : 'Mock mode'}`);
        });
    }
    catch (error) {
        logger_js_1.logger.error('Failed to start server:', error);
        process.exit(1);
    }
};
// Graceful shutdown
process.on('SIGTERM', () => { logger_js_1.logger.info('SIGTERM received. Shutting down...'); process.exit(0); });
process.on('SIGINT', () => { logger_js_1.logger.info('SIGINT received. Shutting down...'); process.exit(0); });
process.on('unhandledRejection', (reason) => { logger_js_1.logger.error('Unhandled Rejection:', reason); });
startServer();
exports.default = app;
//# sourceMappingURL=app.js.map