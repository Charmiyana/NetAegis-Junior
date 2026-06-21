import mongoose, { Document, Model } from 'mongoose';
export interface INotificationSettings {
    email: boolean;
    sms: boolean;
    push: boolean;
    alertSeverityThreshold: 'safe' | 'low' | 'moderate' | 'high' | 'critical';
}
export interface IRefreshToken {
    token: string;
    expiresAt: Date;
    createdAt: Date;
}
export interface IUser extends Document {
    name: string;
    email: string;
    password: string;
    role: 'parent' | 'teacher' | 'child' | 'admin';
    parentEmail?: string;
    phone: string;
    avatar: string;
    children: mongoose.Types.ObjectId[];
    settings: INotificationSettings;
    refreshTokens: IRefreshToken[];
    isActive: boolean;
    lastLogin: Date;
    createdAt: Date;
    updatedAt: Date;
    /** Compare a candidate password against the stored hash */
    comparePassword(candidatePassword: string): Promise<boolean>;
    /** Generate a signed JWT access token */
    generateAuthToken(): string;
    /** Generate a signed JWT refresh token and persist it */
    generateRefreshToken(): Promise<string>;
}
declare const User: Model<IUser>;
export default User;
//# sourceMappingURL=User.d.ts.map