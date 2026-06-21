/**
 * Connect to MongoDB with retry logic.
 * Attempts up to {@link MAX_RETRIES} times with exponential back-off.
 */
export declare function connectDB(): Promise<void>;
export default connectDB;
//# sourceMappingURL=database.d.ts.map