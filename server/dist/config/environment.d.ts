/**
 * Centralized environment configuration for NetAegis Junior.
 * All environment variables are loaded from process.env with sensible defaults.
 */
export declare const env: {
    /** Server port */
    readonly PORT: number;
    /** MongoDB connection URI */
    readonly MONGODB_URI: string;
    /** Secret used to sign access JWTs */
    readonly JWT_SECRET: string;
    /** Secret used to sign refresh JWTs */
    readonly JWT_REFRESH_SECRET: string;
    /** Access token expiry (e.g. '15m', '1h') */
    readonly JWT_EXPIRE: string;
    /** Refresh token expiry (e.g. '7d', '30d') */
    readonly JWT_REFRESH_EXPIRE: string;
    /** OpenAI API key – when absent the mock AI engine is used */
    readonly OPENAI_API_KEY: string;
    /** Twilio credentials for SMS notifications */
    readonly TWILIO_SID: string;
    readonly TWILIO_AUTH_TOKEN: string;
    readonly TWILIO_PHONE: string;
    /** SMTP credentials for email notifications */
    readonly SMTP_HOST: string;
    readonly SMTP_PORT: number;
    readonly SMTP_USER: string;
    readonly SMTP_PASS: string;
    /** Frontend URL (used for CORS and email links) */
    readonly CLIENT_URL: string;
    /** Current runtime environment */
    readonly NODE_ENV: "development" | "production" | "test";
    /** Helper booleans */
    readonly isProduction: boolean;
    readonly isDevelopment: boolean;
    readonly isTest: boolean;
    readonly hasOpenAI: boolean;
    readonly hasEmail: boolean;
    readonly hasTwilio: boolean;
};
export default env;
//# sourceMappingURL=environment.d.ts.map