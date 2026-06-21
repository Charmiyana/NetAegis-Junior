import mongoose, { Document, Model } from 'mongoose';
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
declare const Threat: Model<IThreat>;
export default Threat;
//# sourceMappingURL=Threat.d.ts.map