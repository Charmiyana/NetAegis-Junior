import { ThreatAnalysis } from './aiEngine';
export interface RiskAssessment {
    riskCategory: 'safe' | 'low' | 'moderate' | 'high' | 'critical';
    overallScore: number;
    scoreBreakdown: Record<string, number>;
    summary: string;
    detailedReport: string;
    recommendations: string[];
    requiresImmediateAction: boolean;
}
/**
 * Risk Assessment Engine.
 *
 * Converts raw {@link ThreatAnalysis} results into actionable
 * risk assessments with detailed reports and recommendations.
 */
export declare class RiskEngine {
    /**
     * Assess risk from a single threat analysis result.
     */
    assessRisk(analysis: ThreatAnalysis): RiskAssessment;
    /**
     * Generate context-specific safety recommendations based on analysis.
     */
    generateRecommendations(analysis: ThreatAnalysis): string[];
    /**
     * Calculate a trend score from historical analyses.
     * Returns 0-100 where higher indicates worsening safety trend.
     */
    calculateTrendScore(history: ThreatAnalysis[]): number;
    private computeRiskCategory;
    private buildSummary;
    private buildDetailedReport;
}
/** Global singleton instance of the Risk Engine */
export declare const riskEngine: RiskEngine;
export default riskEngine;
//# sourceMappingURL=riskEngine.d.ts.map