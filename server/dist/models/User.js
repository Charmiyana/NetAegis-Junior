"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const environment_1 = require("../config/environment");
/* ------------------------------------------------------------------ */
/*  Schema                                                             */
/* ------------------------------------------------------------------ */
const NotificationSettingsSchema = new mongoose_1.Schema({
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: true },
    push: { type: Boolean, default: true },
    alertSeverityThreshold: {
        type: String,
        enum: ['safe', 'low', 'moderate', 'high', 'critical'],
        default: 'moderate',
    },
}, { _id: false });
const RefreshTokenSchema = new mongoose_1.Schema({
    token: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    createdAt: { type: Date, default: Date.now },
}, { _id: false });
const UserSchema = new mongoose_1.Schema({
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
    children: [{ type: mongoose_1.Schema.Types.ObjectId, ref: 'Child' }],
    settings: {
        type: NotificationSettingsSchema,
        default: () => ({}),
    },
    refreshTokens: { type: [RefreshTokenSchema], default: [] },
    isActive: { type: Boolean, default: true },
    lastLogin: { type: Date },
}, {
    timestamps: true,
    toJSON: {
        transform(_doc, ret) {
            delete ret.password;
            delete ret.refreshTokens;
            delete ret.__v;
            return ret;
        },
    },
});
/* ------------------------------------------------------------------ */
/*  Indexes                                                            */
/* ------------------------------------------------------------------ */
UserSchema.index({ email: 1 });
UserSchema.index({ role: 1 });
/* ------------------------------------------------------------------ */
/*  Pre-save hook – hash password                                      */
/* ------------------------------------------------------------------ */
UserSchema.pre('save', async function (next) {
    if (!this.isModified('password'))
        return next();
    try {
        const salt = await bcryptjs_1.default.genSalt(12);
        this.password = await bcryptjs_1.default.hash(this.password, salt);
        next();
    }
    catch (err) {
        next(err);
    }
});
/* ------------------------------------------------------------------ */
/*  Instance methods                                                   */
/* ------------------------------------------------------------------ */
UserSchema.methods.comparePassword = async function (candidatePassword) {
    return bcryptjs_1.default.compare(candidatePassword, this.password);
};
UserSchema.methods.generateAuthToken = function () {
    return jsonwebtoken_1.default.sign({ id: this._id, role: this.role }, environment_1.env.JWT_SECRET, { expiresIn: environment_1.env.JWT_EXPIRE });
};
UserSchema.methods.generateRefreshToken = async function () {
    const token = jsonwebtoken_1.default.sign({ id: this._id, role: this.role, type: 'refresh' }, environment_1.env.JWT_REFRESH_SECRET, { expiresIn: environment_1.env.JWT_REFRESH_EXPIRE });
    // Parse expiry from the env value (e.g. '7d' → 7 days)
    const daysMatch = environment_1.env.JWT_REFRESH_EXPIRE.match(/^(\d+)d$/);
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
const User = mongoose_1.default.model('User', UserSchema);
exports.default = User;
//# sourceMappingURL=User.js.map