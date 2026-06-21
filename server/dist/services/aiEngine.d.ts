/** Result returned by every analysis method */
export interface ThreatAnalysis {
    threatTypes: string[];
    overallScore: number;
    riskLevel: 'safe' | 'low' | 'moderate' | 'high' | 'critical';
    confidence: number;
    evidence: string[];
    explanation: string;
    recommendations: string[];
    categories: Record<string, number>;
}
/**
 * Core AI Threat Detection Engine for NetAegis Junior.
 *
 * Uses OpenAI chat completions when an API key is configured;
 * falls back to a comprehensive keyword-based mock engine otherwise.
 */
export declare class AIThreatEngine {
    private openai;
    constructor();
    /**
     * Analyse text for child-safety threats.
     * Routes to OpenAI or the mock engine depending on configuration.
     */
    analyzeText(text: string): Promise<ThreatAnalysis>;
    private openaiAnalyzeText;
    /**
     * Keyword-and-pattern-based mock analysis engine.
     * Produces convincing demo results without requiring an API key.
     */
    mockAnalyzeText(text: string): ThreatAnalysis;
    /**
     * Analyse a screenshot / image for child-safety threats using OpenAI Vision.
     * Returns a mock result when no API key is configured.
     */
    analyzeImage(imageBase64: string): Promise<ThreatAnalysis>;
    private scoreToRiskLevel;
    private safeResult;
    private mockImageResult;
    private generateExplanation;
    private generateMockRecommendations;
}
/** Global singleton instance of the AI Threat Engine */
export declare const aiEngine: AIThreatEngine;
export default aiEngine;
//# sourceMappingURL=aiEngine.d.ts.map