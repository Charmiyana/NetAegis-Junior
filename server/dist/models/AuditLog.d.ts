import mongoose, { Document, Model } from 'mongoose';
export interface IAuditLog extends Document {
    user: mongoose.Types.ObjectId | null;
    action: string;
    resource: string;
    details: string;
    ipAddress: string;
    userAgent: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const AuditLog: Model<IAuditLog>;
export default AuditLog;
//# sourceMappingURL=AuditLog.d.ts.map