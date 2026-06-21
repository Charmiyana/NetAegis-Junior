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
        `🚨 Security Alert - Threat Detected`,
        this.buildAlertEmailHTML(alert),
        this.buildAlertEmailText(alert)
      ),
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
  async sendEmail(to: string, subject: string, html: string, text?: string): Promise<void> {
    if (!to) {
      logger.warn('NotificationService: No email address provided');
      return;
    }

    if (this.emailTransporter) {
      try {
        await this.emailTransporter.sendMail({
          from: `"NetAegis Junior" <${env.SMTP_USER}>`,
          to,
          subject,
          html,
          text: text || html.replace(/<[^>]+>/g, ''),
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

  private buildAlertEmailText(alert: AlertData): string {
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

  private buildAlertEmailHTML(alert: AlertData): string {
    const text = this.buildAlertEmailText(alert);
    return `<div style="font-family:sans-serif;white-space:pre-wrap;">${text}</div>`;
  }

  /* ---------- SMS template ---------- */

  private buildAlertSMS(alert: AlertData): string {
    return (
      `🛡️ NetAegis Junior ALERT\n` +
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
