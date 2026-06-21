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
const AIAnalysisSchema = new mongoose_1.Schema({
    categories: {
        type: mongoose_1.Schema.Types.Mixed,
        default: {},
    },
    confidence: {
        type: Number,
        default: 0,
        min: 0,
        max: 100,
    },
    evidence: { type: [String], default: [] },
    explanation: { type: String, default: '' },
    recommendations: { type: [String], default: [] },
}, { _id: false });
const ThreatSchema = new mongoose_1.Schema({
    analyzedText: {
        type: String,
        required: [true, 'Analyzed text is required'],
    },
    source: {
        type: String,
        enum: {
            values: ['extension', 'upload', 'manual'],
            message: '{VALUE} is not a valid source',
        },
        default: 'manual',
    },
    platform: { type: String, trim: true, default: 'unknown' },
    threatTypes: { type: [String], default: [] },
    overallScore: {
        type: Number,
        required: true,
        min: 0,
        max: 100,
    },
    riskLevel: {
        type: String,
        enum: ['safe', 'low', 'moderate', 'high', 'critical'],
        required: true,
    },
    aiAnalysis: {
        type: AIAnalysisSchema,
        default: () => ({}),
    },
    child: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'Child',
        default: null,
    },
    analyzedBy: {
        type: mongoose_1.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'Analyst user reference is required'],
    },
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
ThreatSchema.index({ analyzedBy: 1, createdAt: -1 });
ThreatSchema.index({ child: 1, createdAt: -1 });
ThreatSchema.index({ riskLevel: 1 });
/* ------------------------------------------------------------------ */
/*  Model                                                              */
/* ------------------------------------------------------------------ */
const Threat = mongoose_1.default.model('Threat', ThreatSchema);
exports.default = Threat;
//# sourceMappingURL=Threat.js.map