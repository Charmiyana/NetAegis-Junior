import mongoose, { Schema, Document, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/environment';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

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

/* ------------------------------------------------------------------ */
/*  Schema                                                             */
/* ------------------------------------------------------------------ */

const NotificationSettingsSchema = new Schema<INotificationSettings>(
  {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    alertSeverityThreshold: {
      type: String,
      enum: ['safe', 'low', 'moderate', 'high', 'critical'],
      default: 'moderate',
    },
  },
  { _id: false },
);

const RefreshTokenSchema = new Schema<IRefreshToken>(
  {
    token: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // never returned by default
    },
    role: {
      type: String,
      enum: {
        values: ['parent', 'teacher', 'child', 'admin'],
        message: '{VALUE} is not a valid role',
      },
      default: 'parent',
    },
    parentEmail: { type: String, lowercase: true },
    phone: { type: String, trim: true, default: '' },
    avatar: { type: String, default: '' },
    children: [{ type: Schema.Types.ObjectId, ref: 'Child' }],
    settings: {
      type: NotificationSettingsSchema,
      default: () => ({}),
    },
    refreshTokens: { type: [RefreshTokenSchema], default: [] },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.password;
        delete ret.refreshTokens;
        delete ret.__v;
        return ret;
      },
    },
  },
);

/* ------------------------------------------------------------------ */
/*  Indexes                                                            */
/* ------------------------------------------------------------------ */

UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });

/* ------------------------------------------------------------------ */
/*  Pre-save hook – hash password                                      */
/* ------------------------------------------------------------------ */

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();

  try {
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (err) {
    next(err as Error);
  }
});

/* ------------------------------------------------------------------ */
/*  Instance methods                                                   */
/* ------------------------------------------------------------------ */

UserSchema.methods.comparePassword = async function (
  candidatePassword: string,
): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.password);
};

UserSchema.methods.generateAuthToken = function (): string {
  return jwt.sign(
    { id: this._id, role: this.role },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRE } as any,
  );
};

UserSchema.methods.generateRefreshToken = async function (): Promise<string> {
  const token = jwt.sign(
    { id: this._id, role: this.role, type: 'refresh' },
    env.JWT_REFRESH_SECRET,
    { expiresIn: env.JWT_REFRESH_EXPIRE } as any,
  );

  // Parse expiry from the env value (e.g. '7d' → 7 days)
  const daysMatch = env.JWT_REFRESH_EXPIRE.match(/^(\d+)d$/);
  const expiresInMs = daysMatch
    ? parseInt(daysMatch[1], 10) * 24 * 60 * 60 * 1000
    : 7 * 24 * 60 * 60 * 1000;

  this.refreshTokens.push({
    token,
    expiresAt: new Date(Date.now() + expiresInMs),
    createdAt: new Date(),
  });

  // Keep at most 5 refresh tokens per user
  if (this.refreshTokens.length > 5) {
    this.refreshTokens = this.refreshTokens.slice(-5);
  }

  await this.save();
  return token;
};

/* ------------------------------------------------------------------ */
/*  Model                                                              */
/* ------------------------------------------------------------------ */

const User: Model<IUser> = mongoose.model<IUser>('User', UserSchema);

export default User;
