import nodemailer from 'nodemailer';
import { env } from '../config/environment';
import { logger } from '../utils/logger';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface AlertData {
  parentEmail: string;
  parentPhone: string;
  parentName: string;
  childName: string;
  threatType: string;
  severity: string;
  riskScore: number;
  platform: string;
  message: string;
  explanation: string;
  recommendations: string[];
  pushToken?: string;
}

/* ------------------------------------------------------------------ */
/*  Notification Service                                               */
/* ------------------------------------------------------------------ */

/**
 * Multi-channel notification service.
 *
 * Sends alerts via SMS (Twilio), email (Nodemailer), and push (FCM).
 * Falls back to `console.log` mock output when credentials are absent.
 */
export class NotificationService {
  private emailTransporter: nodemailer.Transporter | null = null;

  constructor() {
    if (env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS) {
      this.emailTransporter = nodemailer.createTransport({
        host: env.SMTP_HOST,
        port: env.SMTP_PORT,
        secure: env.SMTP_PORT === 465,
        auth: {
          user: env.SMTP_USER,
          pass: env.SMTP_PASS,
        },
      });
      logger.info('NotificationService: Email transport configured');
    } else {
      logger.warn('NotificationService: SMTP not configured – emails will be mocked');
    }
  }

  /* ---------- Orchestrator ---------- */

  /**
   * Send an alert across all available channels.
   */
  async sendAlert(alert: AlertData): Promise<void> {
    const results = await Promise.allSettled([
      this.sendEmail(
        alert.parentEmail,
        `🚨 SafeSphere Alert: ${alert.severity.toUpperCase()} – ${alert.threatType}`,
        this.buildAlertEmailHTML(alert),
      ),
      this.sendSMS(alert.parentPhone, this.buildAlertSMS(alert)),
      alert.pushToken
        ? this.sendPushNotification(alert.pushToken, {
            title: `SafeSphere: ${alert.severity.toUpperCase()} Alert`,
            body: `${alert.threatType} detected for ${alert.childName} on ${alert.platform}`,
            data: { severity: alert.severity, threatType: alert.threatType },
          })
        : Promise.resolve(),
    ]);

    results.forEach((r, i) => {
      const channel = ['email', 'sms', 'push'][i];
      if (r.status === 'rejected') {
        logger.error(`NotificationService: ${channel} failed – ${r.reason}`);
      } else {
        logger.info(`NotificationService: ${channel} sent successfully`);
      }
    });
  }

  /* ---------- SMS (Twilio) ---------- */

  /**
   * Send an SMS via Twilio. Falls back to console.log when credentials are missing.
   */
  async sendSMS(to: string, message: string): Promise<void> {
    if (!to) {
      logger.warn('NotificationService: No phone number provided for SMS');
      return;
    }

    if (env.TWILIO_SID && env.TWILIO_AUTH_TOKEN && env.TWILIO_PHONE) {
      try {
        // Dynamic import to avoid hard dependency when Twilio is not installed
        const twilio = await import('twilio' as string);
        const client = twilio.default(env.TWILIO_SID, env.TWILIO_AUTH_TOKEN);
        await client.messages.create({
          body: message,
          from: env.TWILIO_PHONE,
          to,
        });
        logger.info(`SMS sent to ${to.slice(0, 4)}****`);
      } catch (err) {
        logger.error(`Twilio SMS failed: ${(err as Error).message}`);
        this.mockSMS(to, message);
      }
    } else {
      this.mockSMS(to, message);
    }
  }

  private mockSMS(to: string, message: string): void {
    logger.info(`[MOCK SMS → ${to}] ${message}`);
    console.log(`\n📱 ──── MOCK SMS ────────────────────────`);
    console.log(`   To:   ${to}`);
    console.log(`   Body: ${message}`);
    console.log(`───────────────────────────────────────\n`);
  }

  /* ---------- Email (Nodemailer) ---------- */

  /**
   * Send an email via SMTP. Falls back to console.log when not configured.
   */
  async sendEmail(to: string, subject: string, html: string): Promise<void> {
    if (!to) {
      logger.warn('NotificationService: No email address provided');
      return;
    }

    if (this.emailTransporter) {
      try {
        await this.emailTransporter.sendMail({
          from: `"SafeSphere AI" <${env.SMTP_USER}>`,
          to,
          subject,
          html,
        });
        logger.info(`Email sent to ${to}`);
      } catch (err) {
        logger.error(`Email send failed: ${(err as Error).message}`);
        this.mockEmail(to, subject, html);
      }
    } else {
      this.mockEmail(to, subject, html);
    }
  }

  private mockEmail(to: string, subject: string, _html: string): void {
    logger.info(`[MOCK EMAIL → ${to}] Subject: ${subject}`);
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
  async sendPushNotification(
    token: string,
    payload: { title: string; body: string; data?: Record<string, string> },
  ): Promise<void> {
    // FCM integration placeholder – log to console
    logger.info(`[MOCK PUSH → ${token.slice(0, 8)}…] ${payload.title}: ${payload.body}`);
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

  private buildAlertEmailHTML(alert: AlertData): string {
    const severityColor: Record<string, string> = {
      safe: '#22c55e',
      low: '#3b82f6',
      moderate: '#f59e0b',
      high: '#ef4444',
      critical: '#dc2626',
    };

    const color = severityColor[alert.severity] || '#6b7280';

    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
</head>
<body style="margin:0;padding:0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background:#f9fafb;">
  <div style="max-width:600px;margin:20px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 6px rgba(0,0,0,0.1);">
    <!-- Header -->
    <div style="background:${color};padding:24px;text-align:center;">
      <h1 style="margin:0;color:#fff;font-size:24px;">🛡️ SafeSphere Alert</h1>
      <p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:14px;">${alert.severity.toUpperCase()} Severity</p>
    </div>

    <!-- Body -->
    <div style="padding:24px;">
      <p style="margin:0 0 8px;color:#374151;">Hello <strong>${alert.parentName}</strong>,</p>
      <p style="margin:0 0 20px;color:#374151;">
        We detected a <strong style="color:${color};">${alert.severity}</strong>-level
        <strong>${alert.threatType}</strong> threat involving
        <strong>${alert.childName}</strong> on <strong>${alert.platform}</strong>.
      </p>

      <!-- Score badge -->
      <div style="text-align:center;margin:20px 0;">
        <div style="display:inline-block;background:${color};color:#fff;border-radius:50%;width:80px;height:80px;line-height:80px;font-size:28px;font-weight:bold;">
          ${alert.riskScore}
        </div>
        <p style="margin:8px 0 0;color:#6b7280;font-size:12px;">Risk Score / 100</p>
      </div>

      <!-- Explanation -->
      <div style="background:#f3f4f6;border-radius:8px;padding:16px;margin:20px 0;">
        <h3 style="margin:0 0 8px;color:#1f2937;font-size:14px;">AI Analysis</h3>
        <p style="margin:0;color:#4b5563;font-size:14px;">${alert.explanation}</p>
      </div>

      <!-- Recommendations -->
      <div style="margin:20px 0;">
        <h3 style="margin:0 0 12px;color:#1f2937;font-size:14px;">Recommended Actions</h3>
        <ul style="margin:0;padding:0 0 0 20px;color:#4b5563;font-size:14px;">
          ${alert.recommendations.map((r) => `<li style="margin:4px 0;">${r}</li>`).join('')}
        </ul>
      </div>

      <!-- CTA -->
      <div style="text-align:center;margin:24px 0;">
        <a href="${env.CLIENT_URL}/dashboard"
           style="display:inline-block;background:${color};color:#fff;text-decoration:none;padding:12px 32px;border-radius:8px;font-weight:600;font-size:14px;">
          View Dashboard
        </a>
      </div>
    </div>

    <!-- Footer -->
    <div style="background:#f9fafb;padding:16px;text-align:center;border-top:1px solid #e5e7eb;">
      <p style="margin:0;color:#9ca3af;font-size:12px;">
        This is an automated alert from SafeSphere AI. Do not reply to this email.
      </p>
    </div>
  </div>
</body>
</html>`;
  }

  /* ---------- SMS template ---------- */

  private buildAlertSMS(alert: AlertData): string {
    return (
      `🛡️ SafeSphere ALERT\n` +
      `${alert.severity.toUpperCase()}: ${alert.threatType} detected\n` +
      `Child: ${alert.childName}\n` +
      `Platform: ${alert.platform}\n` +
      `Score: ${alert.riskScore}/100\n` +
      `View: ${env.CLIENT_URL}/dashboard`
    );
  }
}

/* ------------------------------------------------------------------ */
/*  Singleton export                                                   */
/* ------------------------------------------------------------------ */

/** Global singleton instance of the Notification Service */
export const notificationService = new NotificationService();

export default notificationService;
