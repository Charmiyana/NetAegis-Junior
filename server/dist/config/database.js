"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = connectDB;
const mongoose_1 = __importDefault(require("mongoose"));
const environment_1 = require("./environment");
const logger_1 = require("../utils/logger");
/** Maximum number of connection retry attempts */
const MAX_RETRIES = 3;
/** Delay in ms between retries (doubles each attempt) */
const BASE_RETRY_DELAY = 3000;
/**
 * Connect to MongoDB with retry logic.
 * Attempts up to {@link MAX_RETRIES} times with exponential back-off.
 */
async function connectDB() {
    let attempt = 0;
    while (attempt < MAX_RETRIES) {
        try {
            attempt++;
            logger_1.logger.info(`MongoDB connection attempt ${attempt}/${MAX_RETRIES} → ${environment_1.env.MONGODB_URI.replace(/\/\/.*@/, '//<credentials>@')}`);
            await mongoose_1.default.connect(environment_1.env.MONGODB_URI, {
                maxPoolSize: 10,
                serverSelectionTimeoutMS: 5000,
                socketTimeoutMS: 45000,
            });
            logger_1.logger.info('✅ MongoDB connected successfully');
            return; // success – exit the loop
        }
        catch (err) {
            const error = err;
            logger_1.logger.error(`MongoDB connection attempt ${attempt} failed: ${error.message}`);
            if (attempt >= MAX_RETRIES) {
                logger_1.logger.error('❌ All MongoDB connection attempts exhausted. Exiting.');
                throw error;
            }
            const delay = BASE_RETRY_DELAY * Math.pow(2, attempt - 1);
            logger_1.logger.warn(`Retrying in ${delay / 1000}s …`);
            await new Promise((r) => setTimeout(r, delay));
        }
    }
}
/* ------------------------------------------------------------------ */
/*  Mongoose connection event handlers                                 */
/* ------------------------------------------------------------------ */
mongoose_1.default.connection.on('connected', () => {
    logger_1.logger.info('Mongoose default connection is open');
});
mongoose_1.default.connection.on('error', (err) => {
    logger_1.logger.error(`Mongoose default connection error: ${err.message}`);
});
mongoose_1.default.connection.on('disconnected', () => {
    logger_1.logger.warn('Mongoose default connection disconnected');
});
/* Graceful shutdown helper – called from app.ts */
process.on('SIGINT', async () => {
    try {
        await mongoose_1.default.connection.close();
        logger_1.logger.info('Mongoose connection closed through app termination (SIGINT)');
        process.exit(0);
    }
    catch {
        process.exit(1);
    }
});
exports.default = connectDB;
//# sourceMappingURL=database.js.map