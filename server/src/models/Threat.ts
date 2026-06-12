import mongoose, { Schema, Document, Model } from 'mongoose';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface IAIAnalysis {
  categories: Record<string, number>;
  confidence: number;
  evidence: string[];
  explanation: string;
  recommendations: string[];
}

export interface IThreat extends Document {
  analyzedText: string;
  source: 'extension' | 'upload' | 'manual';
  platform: string;
  threatTypes: string[];
  overallScore: number;
  riskLevel: 'safe' | 'low' | 'moderate' | 'high' | 'critical';
  aiAnalysis: IAIAnalysis;
  child: mongoose.Types.ObjectId | null;
  analyzedBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

/* ------------------------------------------------------------------ */
/*  Schema                                                             */
/* ------------------------------------------------------------------ */

const AIAnalysisSchema = new Schema<IAIAnalysis>(
  {
    categories: {
      type: Schema.Types.Mixed,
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
  },
  { _id: false },
);

const ThreatSchema = new Schema<IThreat>(
  {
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
      type: Schema.Types.ObjectId,
      ref: 'Child',
      default: null,
    },
    analyzedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Analyst user reference is required'],
    },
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

ThreatSchema.index({ analyzedBy: 1, createdAt: -1 });
ThreatSchema.index({ child: 1, createdAt: -1 });
ThreatSchema.index({ riskLevel: 1 });

/* ------------------------------------------------------------------ */
/*  Model                                                              */
/* ------------------------------------------------------------------ */

const Threat: Model<IThreat> = mongoose.model<IThreat>('Threat', ThreatSchema);

export default Threat;
