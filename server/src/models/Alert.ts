import mongoose, { Schema, Document, Model } from 'mongoose';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export type ThreatType =
  | 'cyberbullying'
  | 'grooming'
  | 'phishing'
  | 'scam'
  | 'manipulation'
  | 'blackmail'
  | 'harassment'
  | 'inappropriate';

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

/* ------------------------------------------------------------------ */
/*  Schema                                                             */
/* ------------------------------------------------------------------ */

const NotificationsSentSchema = new Schema<INotificationsSent>(
  {
    sms: { type: Boolean, default: false },
    email: { type: Boolean, default: false },
    push: { type: Boolean, default: false },
  },
  { _id: false },
);

const AlertSchema = new Schema<IAlert>(
  {
    child: {
      type: Schema.Types.ObjectId,
      ref: 'Child',
      required: [true, 'Child reference is required'],
      index: true,
    },
    parent: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Parent reference is required'],
      index: true,
    },
    threatType: {
      type: String,
      enum: {
        values: [
          'cyberbullying',
          'grooming',
          'phishing',
          'scam',
          'manipulation',
          'blackmail',
          'harassment',
          'inappropriate',
        ],
        message: '{VALUE} is not a valid threat type',
      },
      required: [true, 'Threat type is required'],
    },
    severity: {
      type: String,
      enum: {
        values: ['safe', 'low', 'moderate', 'high', 'critical'],
        message: '{VALUE} is not a valid severity level',
      },
      required: [true, 'Severity is required'],
      index: true,
    },
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    platform: { type: String, trim: true, default: 'unknown' },
    message: { type: String, required: [true, 'Message is required'] },
    aiExplanation: { type: String, default: '' },
    evidence: { type: [String], default: [] },
    recommendations: { type: [String], default: [] },
    status: {
      type: String,
      enum: ['active', 'reviewing', 'resolved', 'dismissed'],
      default: 'active',
      index: true,
    },
    notificationsSent: {
      type: NotificationsSentSchema,
      default: () => ({}),
    },
    resolvedAt: { type: Date, default: null },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  },
);

/* ------------------------------------------------------------------ */
/*  Indexes                                                            */
/* ------------------------------------------------------------------ */

AlertSchema.index({ parent: 1, createdAt: -1 });
AlertSchema.index({ child: 1, status: 1 });
AlertSchema.index({ severity: 1, status: 1 });

/* ------------------------------------------------------------------ */
/*  Model                                                              */
/* ------------------------------------------------------------------ */

const Alert: Model<IAlert> = mongoose.model<IAlert>('Alert', AlertSchema);

export default Alert;
