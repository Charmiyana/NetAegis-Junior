import mongoose, { Document, Model } from 'mongoose';
export interface IDevice {
    name: string;
    type: 'phone' | 'tablet' | 'computer' | 'other';
    os: string;
    lastSeen: Date;
    isActive: boolean;
}
export interface IChild extends Document {
    name: string;
    age: number;
    parent: mongoose.Types.ObjectId;
    userAccount?: mongoose.Types.ObjectId;
    platforms: string[];
    safetyScore: number;
    riskLevel: 'safe' | 'low' | 'moderate' | 'high' | 'critical';
    totalThreats: number;
    activeAlerts: number;
    devices: IDevice[];
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
declare const Child: Model<IChild>;
export default Child;
//# sourceMappingURL=Child.d.ts.map