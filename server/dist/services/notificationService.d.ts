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
/**
 * Multi-channel notification service.
 *
 * Sends alerts via SMS (Twilio), email (Nodemailer), and push (FCM).
 * Falls back to `console.log` mock output when credentials are absent.
 */
export declare class NotificationService {
    private emailTransporter;
    constructor();
    /**
     * Send an alert across all available channels.
     */
    sendAlert(alert: AlertData): Promise<void>;
    /**
     * Send an SMS via Twilio. Falls back to console.log when credentials are missing.
     */
    sendSMS(to: string, message: string): Promise<void>;
    private mockSMS;
    /**
     * Send an email via SMTP. Falls back to console.log when not configured.
     */
    sendEmail(to: string, subject: string, html: string, text?: string): Promise<void>;
    private mockEmail;
    /**
     * Send a push notification via FCM. Currently a stub that logs output.
     */
    sendPushNotification(token: string, payload: {
        title: string;
        body: string;
        data?: Record<string, string>;
    }): Promise<void>;
    private buildAlertEmailText;
    private buildAlertEmailHTML;
    private buildAlertSMS;
}
/** Global singleton instance of the Notification Service */
export declare const notificationService: NotificationService;
export default notificationService;
//# sourceMappingURL=notificationService.d.ts.map