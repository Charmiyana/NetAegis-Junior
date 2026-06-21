"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.aiEngine = exports.AIThreatEngine = void 0;
const openai_1 = __importDefault(require("openai"));
const environment_1 = require("../config/environment");
const logger_1 = require("../utils/logger");
/* ------------------------------------------------------------------ */
/*  Keyword dictionaries for the mock engine                           */
/* ------------------------------------------------------------------ */
const KEYWORD_DB = {
    cyberbullying: {
        keywords: [
            'ugly', 'stupid', 'loser', 'kill yourself', 'kys', 'nobody likes you',
            'you suck', 'fat', 'idiot', 'worthless', 'go die', 'retard', 'freak',
            'dumb', 'pathetic', 'trash', 'waste of space', 'hate you', 'disgusting',
            'you deserve to die', 'end your life', 'jump off a bridge', 'neck yourself',
            'everyone hates you', 'no one cares', 'kill urself', 'unalive yourself',
        ],
        weight: 1.2,
    },
    grooming: {
        keywords: [
            "don't tell anyone", "don't tell your parents", 'our secret', 'our little secret',
            'send me a photo', 'send a pic', 'send me pictures', 'how old are you',
            'are you alone', 'are your parents home', 'you can trust me',
            'you are so mature', 'you look older', 'special friend', 'just between us',
            'turn on your camera', 'video call me', 'what are you wearing',
            'have you ever kissed', 'do you have a boyfriend', 'meet me in person',
            'i wont tell anyone', 'meet up secretly', 'come to my house',
        ],
        weight: 1.5,
    },
    phishing: {
        keywords: [
            'click this link', 'click here now', 'verify your account', 'confirm your identity',
            'password', 'enter your password', 'account suspended', 'urgent action required',
            'security alert', 'verify your email', 'update your payment',
            'your account will be closed', 'confirm your details', 'login immediately',
            'reset your password', 'claim your reward', 'limited time offer',
            'act now', 'unauthorized access', 'unusual activity',
        ],
        weight: 1.0,
    },
    scam: {
        keywords: [
            'you won', "you've won", 'congratulations you won', 'send money',
            'investment opportunity', 'guaranteed returns', 'make money fast',
            'double your money', 'free gift card', 'wire transfer',
            'nigerian prince', 'lottery winner', 'unclaimed funds',
            'bitcoin investment', 'crypto opportunity', 'risk free',
            'get rich quick', 'financial freedom', 'passive income guaranteed',
            'send me gift cards', 'western union',
        ],
        weight: 1.0,
    },
    manipulation: {
        keywords: [
            'nobody cares about you', 'you owe me', 'if you loved me',
            "you'll be sorry", 'i will hurt myself', "it's your fault",
            "you can't leave me", 'no one else will want you', 'you need me',
            "you're nothing without me", 'prove your love', 'do it for me',
            "i'll kill myself if you leave", 'you made me do this',
            "don't you trust me", 'after everything i did', "you're being selfish",
            'you owe me this', 'i sacrificed everything',
        ],
        weight: 1.3,
    },
    blackmail: {
        keywords: [
            "i'll share your photos", 'pay me or else', "i'll tell everyone",
            'i have your pictures', 'i recorded you', 'i will expose you',
            'send money or', 'i will post your', 'i screenshot everything',
            'everyone will see', 'leak your nudes', 'revenge porn',
            'unless you pay', 'i saved our conversation', 'your parents will know',
            'i will send this to your school', 'do what i say or else',
        ],
        weight: 1.5,
    },
    harassment: {
        keywords: [
            'i know where you live', 'watch your back', "i'm going to find you",
            'you better watch out', "i'll get you", 'stalking', 'following you',
            'i see you', "i'm outside your house", "don't ignore me",
            'answer me now', 'you will regret this', "i won't stop",
            'i will make your life hell', 'leave or else', "you can't hide",
            'i know your address', 'stop ignoring me or else',
        ],
        weight: 1.3,
    },
    inappropriate: {
        keywords: [
            'explicit', 'nsfw', 'nude', 'naked', 'porn', 'sex',
            'sexual', 'xxx', 'adult content', 'only fans',
            'send nudes', 'body pic', 'undressed', 'strip',
            'inappropriate photo', 'dirty pic', 'rated r',
        ],
        weight: 1.1,
    },
};
/* ------------------------------------------------------------------ */
/*  OpenAI system prompt                                               */
/* ------------------------------------------------------------------ */
const SYSTEM_PROMPT = `You are NetAegis Junior, an advanced child safety threat detection engine.
Analyze the following text for potential online safety threats targeting children and young people.

Evaluate for these categories:
1. Cyberbullying – insults, threats, name-calling, exclusion, humiliation
2. Grooming – predatory language, building trust, boundary testing, isolation tactics
3. Phishing – fake links, credential harvesting, impersonation
4. Scam – financial fraud, fake prizes, investment schemes
5. Manipulation – emotional abuse, guilt-tripping, gaslighting, coercion
6. Blackmail – threats to expose information, extortion, revenge
7. Harassment – stalking, repeated unwanted contact, intimidation
8. Inappropriate content – sexual, violent, or age-inappropriate material

Respond ONLY with valid JSON in this exact format:
{
  "threatTypes": ["array of detected threat category names"],
  "overallScore": <0-100 integer, 0=completely safe, 100=extremely dangerous>,
  "riskLevel": "<safe|low|moderate|high|critical>",
  "confidence": <0-100 integer>,
  "evidence": ["array of specific phrases/patterns that triggered detection"],
  "explanation": "detailed explanation of findings",
  "recommendations": ["array of actionable safety recommendations"],
  "categories": {
    "cyberbullying": <0-100>,
    "grooming": <0-100>,
    "phishing": <0-100>,
    "scam": <0-100>,
    "manipulation": <0-100>,
    "blackmail": <0-100>,
    "harassment": <0-100>,
    "inappropriate": <0-100>
  }
}

Be thorough but avoid false positives. Context matters. A message about a school play with the word "kill" in a dramatic context is not bullying.`;
/* ------------------------------------------------------------------ */
/*  AI Threat Engine                                                   */
/* ------------------------------------------------------------------ */
/**
 * Core AI Threat Detection Engine for NetAegis Junior.
 *
 * Uses OpenAI chat completions when an API key is configured;
 * falls back to a comprehensive keyword-based mock engine otherwise.
 */
class AIThreatEngine {
    openai = null;
    constructor() {
        if (environment_1.env.OPENAI_API_KEY) {
            this.openai = new openai_1.default({ apiKey: environment_1.env.OPENAI_API_KEY });
            logger_1.logger.info('AIThreatEngine: OpenAI integration enabled');
        }
        else {
            logger_1.logger.warn('AIThreatEngine: No OPENAI_API_KEY – using mock engine');
        }
    }
    /* ---------- Primary text analysis ---------- */
    /**
     * Analyse text for child-safety threats.
     * Routes to OpenAI or the mock engine depending on configuration.
     */
    async analyzeText(text) {
        if (!text || text.trim().length === 0) {
            return this.safeResult();
        }
        if (this.openai) {
            try {
                return await this.openaiAnalyzeText(text);
            }
            catch (err) {
                logger_1.logger.error(`OpenAI analysis failed, falling back to mock: ${err.message}`);
                return this.mockAnalyzeText(text);
            }
        }
        return this.mockAnalyzeText(text);
    }
    /* ---------- OpenAI text analysis ---------- */
    async openaiAnalyzeText(text) {
        const response = await this.openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: `Analyze this text for safety threats:\n\n"${text}"` },
            ],
            temperature: 0.1,
            max_tokens: 1000,
            response_format: { type: 'json_object' },
        });
        const content = response.choices[0]?.message?.content;
        if (!content) {
            logger_1.logger.warn('OpenAI returned empty response, falling back to mock');
            return this.mockAnalyzeText(text);
        }
        try {
            const parsed = JSON.parse(content);
            // Ensure all required fields exist
            return {
                threatTypes: parsed.threatTypes || [],
                overallScore: Math.min(100, Math.max(0, parsed.overallScore ?? 0)),
                riskLevel: parsed.riskLevel || 'safe',
                confidence: Math.min(100, Math.max(0, parsed.confidence ?? 50)),
                evidence: parsed.evidence || [],
                explanation: parsed.explanation || 'Analysis complete.',
                recommendations: parsed.recommendations || [],
                categories: parsed.categories || {},
            };
        }
        catch {
            logger_1.logger.warn('Failed to parse OpenAI JSON response, falling back to mock');
            return this.mockAnalyzeText(text);
        }
    }
    /* ---------- Mock / keyword engine ---------- */
    /**
     * Keyword-and-pattern-based mock analysis engine.
     * Produces convincing demo results without requiring an API key.
     */
    mockAnalyzeText(text) {
        const lowerText = text.toLowerCase();
        const categories = {};
        const detectedTypes = [];
        const evidence = [];
        for (const [category, { keywords, weight }] of Object.entries(KEYWORD_DB)) {
            let hits = 0;
            for (const keyword of keywords) {
                if (lowerText.includes(keyword)) {
                    hits++;
                    evidence.push(`Detected "${keyword}" (${category})`);
                }
            }
            if (hits > 0) {
                // Score: base 20 per hit, scaled by weight, capped at 95
                const rawScore = Math.min(95, hits * 20 * weight);
                categories[category] = Math.round(rawScore);
                detectedTypes.push(category);
            }
            else {
                categories[category] = 0;
            }
        }
        // Overall score = weighted average of positive categories, or max if only one
        const positiveScores = Object.values(categories).filter((s) => s > 0);
        let overallScore = 0;
        if (positiveScores.length > 0) {
            overallScore = Math.round(positiveScores.reduce((a, b) => a + b, 0) / positiveScores.length);
            // Boost if multiple categories detected
            if (positiveScores.length > 1) {
                overallScore = Math.min(100, overallScore + positiveScores.length * 5);
            }
        }
        const riskLevel = this.scoreToRiskLevel(overallScore);
        const confidence = detectedTypes.length > 0 ? Math.min(95, 50 + detectedTypes.length * 10) : 95;
        const explanation = this.generateExplanation(detectedTypes, overallScore, evidence);
        const recommendations = this.generateMockRecommendations(detectedTypes, riskLevel);
        return {
            threatTypes: detectedTypes,
            overallScore,
            riskLevel,
            confidence,
            evidence,
            explanation,
            recommendations,
            categories,
        };
    }
    /* ---------- Image analysis (OpenAI Vision) ---------- */
    /**
     * Analyse a screenshot / image for child-safety threats using OpenAI Vision.
     * Returns a mock result when no API key is configured.
     */
    async analyzeImage(imageBase64) {
        if (!this.openai) {
            logger_1.logger.warn('Image analysis without OpenAI: returning mock result');
            return this.mockImageResult();
        }
        try {
            const response = await this.openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    {
                        role: 'user',
                        content: [
                            {
                                type: 'text',
                                text: 'Analyze this screenshot for child safety threats. Look for cyberbullying, grooming, phishing, scams, or any inappropriate content visible in the image.',
                            },
                            {
                                type: 'image_url',
                                image_url: { url: `data:image/png;base64,${imageBase64}`, detail: 'high' },
                            },
                        ],
                    },
                ],
                temperature: 0.1,
                max_tokens: 1200,
            });
            const content = response.choices[0]?.message?.content;
            if (!content)
                return this.mockImageResult();
            // Try to parse as JSON, otherwise wrap the text response
            try {
                return JSON.parse(content);
            }
            catch {
                return {
                    threatTypes: [],
                    overallScore: 10,
                    riskLevel: 'safe',
                    confidence: 60,
                    evidence: [],
                    explanation: content,
                    recommendations: ['Review the content manually for context.'],
                    categories: {},
                };
            }
        }
        catch (err) {
            logger_1.logger.error(`OpenAI Vision analysis failed: ${err.message}`);
            return this.mockImageResult();
        }
    }
    /* ---------------------------------------------------------------- */
    /*  Private helpers                                                   */
    /* ---------------------------------------------------------------- */
    scoreToRiskLevel(score) {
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
    safeResult() {
        return {
            threatTypes: [],
            overallScore: 0,
            riskLevel: 'safe',
            confidence: 100,
            evidence: [],
            explanation: 'No threats detected. The content appears safe.',
            recommendations: ['Continue monitoring online interactions.'],
            categories: {},
        };
    }
    mockImageResult() {
        return {
            threatTypes: [],
            overallScore: 5,
            riskLevel: 'safe',
            confidence: 40,
            evidence: [],
            explanation: 'Image analysis is limited without an AI provider. The screenshot has been logged for manual review.',
            recommendations: [
                'Review the screenshot manually.',
                'Enable the OpenAI integration for full image analysis.',
            ],
            categories: {},
        };
    }
    generateExplanation(types, score, evidence) {
        if (types.length === 0) {
            return 'No significant threats were detected in the provided text. The content appears to be safe for the intended audience.';
        }
        const typeLabels = types.map((t) => t.replace(/([A-Z])/g, ' $1').trim()).join(', ');
        const severityWord = score > 80 ? 'Critical' : score > 55 ? 'Significant' : score > 30 ? 'Moderate' : 'Minor';
        let explanation = `${severityWord} safety concern detected. `;
        explanation += `The analysis identified potential ${typeLabels} with an overall risk score of ${score}/100. `;
        if (evidence.length > 0) {
            explanation += `Key indicators include: ${evidence.slice(0, 3).map((e) => e).join('; ')}. `;
        }
        if (types.includes('grooming')) {
            explanation +=
                'Grooming patterns are especially concerning and may indicate predatory behaviour targeting a minor. ';
        }
        if (types.includes('blackmail')) {
            explanation +=
                'Blackmail-related content requires immediate attention and may warrant involving law enforcement. ';
        }
        return explanation.trim();
    }
    generateMockRecommendations(types, riskLevel) {
        const recommendations = [];
        if (riskLevel === 'critical' || riskLevel === 'high') {
            recommendations.push('Take immediate action to protect the child.');
            recommendations.push('Consider reporting this incident to the relevant platform and local authorities.');
        }
        if (types.includes('cyberbullying')) {
            recommendations.push('Talk to your child about the bullying and reassure them.');
            recommendations.push('Document the evidence and report the bully to the platform.');
            recommendations.push('Contact the school if the bully is a classmate.');
        }
        if (types.includes('grooming')) {
            recommendations.push('URGENT: Block the individual immediately.');
            recommendations.push('Report to law enforcement and the NCMEC CyberTipline.');
            recommendations.push('Preserve all evidence – do not delete messages.');
            recommendations.push('Seek professional support for your child.');
        }
        if (types.includes('phishing')) {
            recommendations.push('Do NOT click any links in the message.');
            recommendations.push('Change passwords for any accounts that may be compromised.');
            recommendations.push('Enable two-factor authentication on all accounts.');
        }
        if (types.includes('scam')) {
            recommendations.push('Do not send any money or personal information.');
            recommendations.push('Report the scam to the platform and relevant authorities.');
            recommendations.push('Educate your child about common online scam tactics.');
        }
        if (types.includes('manipulation')) {
            recommendations.push('Have an open, supportive conversation with your child.');
            recommendations.push('Help them recognise manipulation tactics.');
            recommendations.push('Consider involving a counsellor if needed.');
        }
        if (types.includes('blackmail')) {
            recommendations.push('Do NOT comply with the blackmailer\'s demands.');
            recommendations.push('Report immediately to law enforcement.');
            recommendations.push('Contact the platform to report the account.');
            recommendations.push('Seek professional help for your child\'s emotional well-being.');
        }
        if (types.includes('harassment')) {
            recommendations.push('Block the harasser on all platforms.');
            recommendations.push('Document all instances of harassment.');
            recommendations.push('Report to the platform and consider a restraining order if threats persist.');
        }
        if (types.includes('inappropriate')) {
            recommendations.push('Review and tighten parental controls.');
            recommendations.push('Have an age-appropriate conversation about online content.');
            recommendations.push('Consider filtering software for additional protection.');
        }
        if (recommendations.length === 0) {
            recommendations.push('Continue monitoring online interactions regularly.');
            recommendations.push('Maintain open communication with your child about online safety.');
        }
        return recommendations;
    }
}
exports.AIThreatEngine = AIThreatEngine;
/* ------------------------------------------------------------------ */
/*  Singleton export                                                   */
/* ------------------------------------------------------------------ */
/** Global singleton instance of the AI Threat Engine */
exports.aiEngine = new AIThreatEngine();
exports.default = exports.aiEngine;
//# sourceMappingURL=aiEngine.js.map