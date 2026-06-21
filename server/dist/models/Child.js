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
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importStar(require("mongoose"));
/* ------------------------------------------------------------------ */
/*  Schema                                                             */
/* ------------------------------------------------------------------ */
const DeviceSchema = new mongoose_1.Schema({
    name: { type: String, required: true, trim: true },
    type: {
        type: String,
        enum: ['phone', 'tablet', 'computer', 'other'],
        default: 'phone',
    },
    os: { type: String, default: '' },
    lastSeen: { type: Date, default: Date.now },
    isActive: { type: Boolean, default: true },
}, { _id: false });
const ChildSchema = new mongoose_1.Schema({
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
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Parent reference is required'],
        index: true,
    },
    userAccount: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        default: null,
        index: true,
    },
    platforms: {
        type: [String],
        default: [],
        validate: {
            validator(val) {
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
}, {
    timestamps: true,
    toJSON: {
        transform(_doc, ret) {
            delete ret.__v;
            return ret;
        },
    },
});
/* ------------------------------------------------------------------ */
/*  Indexes                                                            */
/* ------------------------------------------------------------------ */
ChildSchema.index({ parent: 1, name: 1 });
ChildSchema.index({ safetyScore: 1 });
/* ------------------------------------------------------------------ */
/*  Model                                                              */
/* ------------------------------------------------------------------ */
const Child = mongoose_1.default.model('Child', ChildSchema);
exports.default = Child;
//# sourceMappingURL=Child.js.map