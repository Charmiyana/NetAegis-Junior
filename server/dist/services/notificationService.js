"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationService = exports.NotificationService = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const environment_1 = require("../config/environment");
const logger_1 = require("../utils/logger");
/* ------------------------------------------------------------------ */
/*  Notification Service                                               */
/* ------------------------------------------------------------------ */
/**
 * Multi-channel notification service.
 *
 * Sends alerts via SMS (Twilio), email (Nodemailer), and push (FCM).
 * Falls back to `console.log` mock output when credentials are absent.
 */
class NotificationService {
    emailTransporter = null;
    constructor() {
        if (environment_1.env.SMTP_HOST && environment_1.env.SMTP_USER && environment_1.env.SMTP_PASS) {
            this.emailTransporter = nodemailer_1.default.createTransport({
                host: environment_1.env.SMTP_HOST,
                port: environment_1.env.SMTP_PORT,
                secure: environment_1.env.SMTP_PORT === 465,
                auth: {
                    user: environment_1.env.SMTP_USER,
                    pass: environment_1.env.SMTP_PASS,
                },
            });
            logger_1.logger.info('NotificationService: Email transport configured');
        }
        else {
            logger_1.logger.warn('NotificationService: SMTP not configured – emails will be mocked');
        }
    }
    /* ---------- Orchestrator ---------- */
    /**
     * Send an alert across all available channels.
     */
    async sendAlert(alert) {
        const results = await Promise.allSettled([
            this.sendEmail(alert.parentEmail, `🚨 Security Alert - Threat Detected`, this.buildAlertEmailHTML(alert), this.buildAlertEmailText(alert)),
            this.sendSMS(alert.parentPhone, this.buildAlertSMS(alert)),
            alert.pushToken
                ? this.sendPushNotification(alert.pushToken, {
                    title: `NetAegis Junior: ${alert.severity.toUpperCase()} Alert`,
                    body: `${alert.threatType} detected for ${alert.childName} on ${alert.platform}`,
                    data: { severity: alert.severity, threatType: alert.threatType },
                })
                : Promise.resolve(),
        ]);
        results.forEach((r, i) => {
            const channel = ['email', 'sms', 'push'][i];
            if (r.status === 'rejected') {
                logger_1.logger.error(`NotificationService: ${channel} failed – ${r.reason}`);
            }
            else {
                logger_1.logger.info(`NotificationService: ${channel} sent successfully`);
            }
        });
    }
    /* ---------- SMS (Twilio) ---------- */
    /**
     * Send an SMS via Twilio. Falls back to console.log when credentials are missing.
     */
    async sendSMS(to, message) {
        if (!to) {
            logger_1.logger.warn('NotificationService: No phone number provided for SMS');
            return;
        }
        if (environment_1.env.TWILIO_SID && environment_1.env.TWILIO_AUTH_TOKEN && environment_1.env.TWILIO_PHONE) {
            try {
                // Dynamic import to avoid hard dependency when Twilio is not installed
                const twilio = await Promise.resolve(`${'twilio'}`).then(s => __importStar(require(s)));
                const client = twilio.default(environment_1.env.TWILIO_SID, environment_1.env.TWILIO_AUTH_TOKEN);
                await client.messages.create({
                    body: message,
                    from: environment_1.env.TWILIO_PHONE,
                    to,
                });
                logger_1.logger.info(`SMS sent to ${to.slice(0, 4)}****`);
            }
            catch (err) {
                logger_1.logger.error(`Twilio SMS failed: ${err.message}`);
                this.mockSMS(to, message);
            }
        }
        else {
            this.mockSMS(to, message);
        }
    }
    mockSMS(to, message) {
        logger_1.logger.info(`[MOCK SMS → ${to}] ${message}`);
        console.log(`\n📱 ──── MOCK SMS ────────────────────────`);
        console.log(`   To:   ${to}`);
        console.log(`   Body: ${message}`);
        console.log(`───────────────────────────────────────\n`);
    }
    /* ---------- Email (Nodemailer) ---------- */
    /**
     * Send an email via SMTP. Falls back to console.log when not configured.
     */
    async sendEmail(to, subject, html, text) {
        if (!to) {
            logger_1.logger.warn('NotificationService: No email address provided');
            return;
        }
        if (this.emailTransporter) {
            try {
                await this.emailTransporter.sendMail({
                    from: `"NetAegis Junior" <${environment_1.env.SMTP_USER}>`,
                    to,
                    subject,
                    html,
                    text: text || html.replace(/<[^>]+>/g, ''),
                });
                logger_1.logger.info(`Email sent to ${to}`);
            }
            catch (err) {
                logger_1.logger.error(`Email send failed: ${err.message}`);
                this.mockEmail(to, subject, html);
            }
        }
        else {
            this.mockEmail(to, subject, html);
        }
    }
    mockEmail(to, subject, _html) {
        logger_1.logger.info(`[MOCK EMAIL → ${to}] Subject: ${subject}`);
        console.log(`\n📧 ──── MOCK EMAIL ──────────────────────`);
        console.log(`   To:      ${to}`);
        console.log(`   Subject: ${subject}`);
        console.log(`   (HTML body omitted in mock mode)`);
        console.log(`───────────────────────────────────────\n`);
    }
    /* ---------- Push (FCM stub) ---------- */
    /**
     * Send a push notification via FCM. Currently a stub that logs output.
     */
    async sendPushNotification(token, payload) {
        // FCM integration placeholder – log to console
        logger_1.logger.info(`[MOCK PUSH → ${token.slice(0, 8)}…] ${payload.title}: ${payload.body}`);
        console.log(`\n🔔 ──── MOCK PUSH NOTIFICATION ──────────`);
        console.log(`   Token: ${token.slice(0, 12)}…`);
        console.log(`   Title: ${payload.title}`);
        console.log(`   Body:  ${payload.body}`);
        if (payload.data) {
            console.log(`   Data:  ${JSON.stringify(payload.data)}`);
        }
        console.log(`───────────────────────────────────────\n`);
    }
    /* ---------- HTML email template ---------- */
    buildAlertEmailText(alert) {
        return `A potential cybersecurity threat has been detected on your child's device.

Threat Type:
${alert.threatType}

Risk Level:
${alert.severity}

Website:
${alert.platform}

Time:
${new Date().toLocaleString()}

Recommended Action:
Review activity and discuss safe browsing practices.

Regards,
NetAegis Junior Security Team`;
    }
    buildAlertEmailHTML(alert) {
        const text = this.buildAlertEmailText(alert);
        return `<div style="font-family:sans-serif;white-space:pre-wrap;">${text}</div>`;
    }
    /* ---------- SMS template ---------- */
    buildAlertSMS(alert) {
        return (`🛡️ NetAegis Junior ALERT\n` +
            `${alert.severity.toUpperCase()}: ${alert.threatType} detected\n` +
            `Child: ${alert.childName}\n` +
            `Platform: ${alert.platform}\n` +
            `Score: ${alert.riskScore}/100\n` +
            `View: ${environment_1.env.CLIENT_URL}/dashboard`);
    }
}
exports.NotificationService = NotificationService;
/* ------------------------------------------------------------------ */
/*  Singleton export                                                   */
/* ------------------------------------------------------------------ */
/** Global singleton instance of the Notification Service */
exports.notificationService = new NotificationService();
exports.default = exports.notificationService;
//# sourceMappingURL=notificationService.js.map