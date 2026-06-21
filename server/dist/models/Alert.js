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
const NotificationsSentSchema = new mongoose_1.Schema({
    sms: { type: Boolean, default: false },
    email: { type: Boolean, default: false },
    push: { type: Boolean, default: false },
}, { _id: false });
const AlertSchema = new mongoose_1.Schema({
    child: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Child',
        required: [true, 'Child reference is required'],
        index: true,
    },
    parent: {
        type: mongoose_1.Schema.Types.ObjectId,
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
    resolvedBy: { type: mongoose_1.Schema.Types.ObjectId, ref: 'User', default: null },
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
AlertSchema.index({ parent: 1, createdAt: -1 });
AlertSchema.index({ child: 1, status: 1 });
AlertSchema.index({ severity: 1, status: 1 });
/* ------------------------------------------------------------------ */
/*  Model                                                              */
/* ------------------------------------------------------------------ */
const Alert = mongoose_1.default.model('Alert', AlertSchema);
exports.default = Alert;
//# sourceMappingURL=Alert.js.map