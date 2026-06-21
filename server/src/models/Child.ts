import mongoose, { Schema, Document, Model } from 'mongoose';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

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

/* ------------------------------------------------------------------ */
/*  Schema                                                             */
/* ------------------------------------------------------------------ */

const DeviceSchema = new Schema<IDevice>(
  {
    name: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['phone', 'tablet', 'computer', 'other'],
      default: 'phone',
    },
    os: { type: String, default: '' },
    lastSeen: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
  },
  { _id: false },
);

const ChildSchema = new Schema<IChild>(
  {
    name: {
      type: String,
      required: [true, 'Child name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    age: {
      type: Number,
      required: [true, 'Age is required'],
      min: [1, 'Age must be at least 1'],
      max: [18, 'Age cannot exceed 18'],
    },
    parent: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Parent reference is required'],
      index: true,
    },
    userAccount: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
      index: true,
    },
    platforms: {
      type: [String],
      default: [],
      validate: {
        validator(val: string[]) {
          const allowed = [
            'instagram',
            'tiktok',
            'snapchat',
            'facebook',
            'twitter',
            'youtube',
            'discord',
            'whatsapp',
            'telegram',
            'reddit',
            'other',
          ];
          return val.every((p) => allowed.includes(p.toLowerCase()));
        },
        message: 'One or more platforms are invalid.',
      },
    },
    safetyScore: {
      type: Number,
      default: 100,
      min: 0,
      max: 100,
    },
    riskLevel: {
      type: String,
      enum: ['safe', 'low', 'moderate', 'high', 'critical'],
      default: 'safe',
    },
    totalThreats: { type: Number, default: 0, min: 0 },
    activeAlerts: { type: Number, default: 0, min: 0 },
    devices: { type: [DeviceSchema], default: [] },
    isActive: { type: Boolean, default: true },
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

ChildSchema.index({ parent: 1, name: 1 });
ChildSchema.index({ safetyScore: 1 });

/* ------------------------------------------------------------------ */
/*  Model                                                              */
/* ------------------------------------------------------------------ */

const Child: Model<IChild> = mongoose.model<IChild>('Child', ChildSchema);

export default Child;
