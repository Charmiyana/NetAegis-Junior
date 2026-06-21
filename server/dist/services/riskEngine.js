"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.riskEngine = exports.RiskEngine = void 0;
const logger_1 = require("../utils/logger");
/* ------------------------------------------------------------------ */
/*  Risk Assessment Engine                                             */
/* ------------------------------------------------------------------ */
/**
 * Risk Assessment Engine.
 *
 * Converts raw {@link ThreatAnalysis} results into actionable
 * risk assessments with detailed reports and recommendations.
 */
class RiskEngine {
    /**
     * Assess risk from a single threat analysis result.
     */
    assessRisk(analysis) {
        const overallScore = analysis.overallScore;
        const riskCategory = this.computeRiskCategory(overallScore);
        const scoreBreakdown = {};
        if (analysis.categories) {
            for (const [cat, score] of Object.entries(analysis.categories)) {
                if (score > 0)
                    scoreBreakdown[cat] = score;
            }
        }
        const summary = this.buildSummary(riskCategory, analysis.threatTypes, overallScore);
        const detailedReport = this.buildDetailedReport(analysis);
        const recommendations = this.generateRecommendations(analysis);
        const requiresImmediateAction = riskCategory === 'critical' || riskCategory === 'high';
        logger_1.logger.debug(`RiskEngine assessed score=${overallScore} category=${riskCategory}`);
        return {
            riskCategory,
            overallScore,
            scoreBreakdown,
            summary,
            detailedReport,
            recommendations,
            requiresImmediateAction,
        };
    }
    /**
     * Generate context-specific safety recommendations based on analysis.
     */
    generateRecommendations(analysis) {
        const recs = [];
        const types = analysis.threatTypes;
        const score = analysis.overallScore;
        // Severity-based general recommendations
        if (score >= 80) {
            recs.push('🚨 IMMEDIATE ACTION REQUIRED: This content poses a serious risk.');
            recs.push('Contact local authorities or child protection services if a real threat is identified.');
        }
        else if (score >= 55) {
            recs.push('⚠️ Review this content carefully and discuss it with your child.');
        }
        else if (score >= 30) {
            recs.push('📋 Monitor the situation and keep a record of similar interactions.');
        }
        // Category-specific recommendations
        if (types.includes('grooming')) {
            recs.push('Block the individual and report them to the platform and law enforcement.');
            recs.push('Preserve all message evidence without alerting the predator.');
            recs.push('Contact NCMEC CyberTipline (1-800-843-5678) or equivalent local service.');
        }
        if (types.includes('cyberbullying')) {
            recs.push('Document the bullying with screenshots before reporting.');
            recs.push('Report to the platform and block the bully.');
            recs.push('Speak with your child and reassure them – consider informing the school.');
        }
        if (types.includes('blackmail')) {
            recs.push('Do NOT comply with demands – report to law enforcement immediately.');
            recs.push('Contact the platform\'s trust & safety team.');
        }
        if (types.includes('phishing')) {
            recs.push('Do not click any links or provide personal information.');
            recs.push('Change passwords on any accounts that may have been exposed.');
            recs.push('Enable multi-factor authentication on all accounts.');
        }
        if (types.includes('scam')) {
            recs.push('Do not send money, gift cards, or personal information.');
            recs.push('Report the scam to the platform and the FTC (reportfraud.ftc.gov).');
        }
        if (types.includes('manipulation')) {
            recs.push('Have a calm, supportive conversation with your child.');
            recs.push('Help them recognise emotional manipulation techniques.');
        }
        if (types.includes('harassment')) {
            recs.push('Block the harasser on all platforms and document everything.');
            recs.push('Consider filing a report with the police if threats continue.');
        }
        if (types.includes('inappropriate')) {
            recs.push('Review and update parental control settings.');
            recs.push('Discuss age-appropriate online behaviour with your child.');
        }
        // Always add a general best-practice
        if (recs.length === 0) {
            recs.push('No immediate action required. Continue monitoring online activity.');
        }
        recs.push('Maintain open, judgement-free communication with your child about their online experiences.');
        return recs;
    }
    /**
     * Calculate a trend score from historical analyses.
     * Returns 0-100 where higher indicates worsening safety trend.
     */
    calculateTrendScore(history) {
        if (!history || history.length === 0)
            return 0;
        if (history.length === 1)
            return history[0].overallScore;
        // Weight recent analyses more heavily
        const weights = [];
        const totalWeight = history.reduce((_acc, _item, i) => {
            const w = i + 1; // newer items are later in the array
            weights.push(w);
            return _acc + w;
        }, 0);
        let weightedSum = 0;
        for (let i = 0; i < history.length; i++) {
            weightedSum += history[i].overallScore * weights[i];
        }
        const weightedAvg = weightedSum / totalWeight;
        // Factor in frequency – more frequent threats increase the score
        const recentSlice = history.slice(-5);
        const threatCount = recentSlice.filter((h) => h.overallScore > 30).length;
        const frequencyBonus = Math.min(20, threatCount * 4);
        // Factor in escalation – are scores getting worse?
        let escalationBonus = 0;
        if (history.length >= 3) {
            const firstHalf = history.slice(0, Math.floor(history.length / 2));
            const secondHalf = history.slice(Math.floor(history.length / 2));
            const firstAvg = firstHalf.reduce((s, h) => s + h.overallScore, 0) / firstHalf.length;
            const secondAvg = secondHalf.reduce((s, h) => s + h.overallScore, 0) / secondHalf.length;
            if (secondAvg > firstAvg) {
                escalationBonus = Math.min(15, Math.round((secondAvg - firstAvg) / 2));
            }
        }
        return Math.min(100, Math.round(weightedAvg + frequencyBonus + escalationBonus));
    }
    /* ---------- Private helpers ---------- */
    computeRiskCategory(score) {
        if (score <= 10)
            return 'safe';
        if (score <= 30)
            return 'low';
        if (score <= 55)
            return 'moderate';
        if (score <= 80)
            return 'high';
        return 'critical';
    }
    buildSummary(category, types, score) {
        if (types.length === 0) {
            return `Risk assessment complete. No significant threats detected (score: ${score}/100).`;
        }
        const categoryLabel = category.charAt(0).toUpperCase() + category.slice(1);
        return `${categoryLabel} risk detected. Threat types: ${types.join(', ')}. Overall risk score: ${score}/100.`;
    }
    buildDetailedReport(analysis) {
        const sections = [];
        sections.push(`=== NetAegis Junior Risk Assessment Report ===`);
        sections.push(`Overall Score: ${analysis.overallScore}/100`);
        sections.push(`Risk Level: ${analysis.riskLevel.toUpperCase()}`);
        sections.push(`Confidence: ${analysis.confidence}%`);
        sections.push('');
        if (analysis.threatTypes.length > 0) {
            sections.push(`Detected Threat Types: ${analysis.threatTypes.join(', ')}`);
        }
        else {
            sections.push('Detected Threat Types: None');
        }
        sections.push('');
        if (analysis.categories && Object.keys(analysis.categories).length > 0) {
            sections.push('Category Breakdown:');
            for (const [cat, score] of Object.entries(analysis.categories)) {
                if (score > 0) {
                    sections.push(`  • ${cat}: ${score}/100`);
                }
            }
            sections.push('');
        }
        if (analysis.evidence.length > 0) {
            sections.push('Evidence:');
            analysis.evidence.forEach((e, i) => sections.push(`  ${i + 1}. ${e}`));
            sections.push('');
        }
        sections.push(`Explanation: ${analysis.explanation}`);
        sections.push('');
        sections.push('=== End of Report ===');
        return sections.join('\n');
    }
}
exports.RiskEngine = RiskEngine;
/* ------------------------------------------------------------------ */
/*  Singleton export                                                   */
/* ------------------------------------------------------------------ */
/** Global singleton instance of the Risk Engine */
exports.riskEngine = new RiskEngine();
exports.default = exports.riskEngine;
//# sourceMappingURL=riskEngine.js.map