import mongoose, { Document, Model } from 'mongoose';
export type ThreatType = 'cyberbullying' | 'grooming' | 'phishing' | 'scam' | 'manipulation' | 'blackmail' | 'harassment' | 'inappropriate';
export type Severity = 'safe' | 'low' | 'moderate' | 'high' | 'critical';
export type AlertStatus = 'active' | 'reviewing' | 'resolved' | 'dismissed';
export interface INotificationsSent {
    sms: boolean;
    email: boolean;
    push: boolean;
}
export interface IAlert extends Document {
    child: mongoose.Types.ObjectId;
    parent: mongoose.Types.ObjectId;
    threatType: ThreatType;
    severity: Severity;
    riskScore: number;
    platform: string;
    message: string;
    aiExplanation: string;
    evidence: string[];
    recommendations: string[];
    status: AlertStatus;
    notificationsSent: INotificationsSent;
    resolvedAt: Date | null;
    resolvedBy: mongoose.Types.ObjectId | null;
    createdAt: Date;
    updatedAt: Date;
}
declare const Alert: Model<IAlert>;
export default Alert;
//# sourceMappingURL=Alert.d.ts.map