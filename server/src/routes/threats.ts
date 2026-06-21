import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/auth.js';
import Threat from '../models/Threat.js';
import Alert from '../models/Alert.js';
import { aiEngine } from '../services/aiEngine.js';
import { riskEngine } from '../services/riskEngine.js';
import { notificationService } from '../services/notificationService.js';
import { logger } from '../utils/logger.js';

const router = Router();

/** POST /api/threats/analyze — Analyze text for threats */
router.post('/analyze', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { text, platform, childId } = req.body;
    if (!text) {
      res.status(400).json({ success: false, error: { message: 'Text is required', code: 'MISSING_TEXT', statusCode: 400 } });
      return;
    }

    const analysis = await aiEngine.analyzeText(text);
    const risk = riskEngine.assessRisk(analysis);

    const threat = await Threat.create({
      analyzedText: text,
      source: 'manual',
      platform: platform || 'unknown',
      threatTypes: analysis.threatTypes,
      overallScore: analysis.overallScore,
      riskLevel: analysis.riskLevel,
      aiAnalysis: {
        categories: analysis.threatTypes,
        confidence: analysis.confidence,
        evidence: analysis.evidence,
        explanation: analysis.explanation,
      },
      child: childId || undefined,
      analyzedBy: (req as any).user.id,
    });

    // Create alert if high/critical risk
    if (analysis.riskLevel === 'high' || analysis.riskLevel === 'critical') {
      const alert = await Alert.create({
        child: childId || undefined,
        parent: (req as any).user.id,
        threatType: analysis.threatTypes[0] || 'unknown',
        severity: analysis.riskLevel,
        riskScore: analysis.overallScore,
        platform: platform || 'unknown',
        message: text.substring(0, 500),
        aiExplanation: analysis.explanation,
        evidence: analysis.evidence,
        recommendations: risk.recommendations,
        status: 'active',
      });

      // Send notifications
      try {
        const user = await import('../models/User.js').then(m => m.default.findById((req as any).user.id));
        
        if (childId) {
          const child = await import('../models/Child.js').then(m => m.default.findById(childId));
          if (child) {
            child.totalThreats += 1;
            child.activeAlerts += 1;
            await child.save();
          }
        }

        await notificationService.sendAlert({
          parentEmail: user?.email || '',
          parentPhone: user?.phone || '',
          parentName: user?.name || 'Parent',
          childName: 'Your child',
          platform: platform || 'Unknown',
          threatType: analysis.threatTypes[0] || 'Threat',
          severity: analysis.riskLevel,
          riskScore: analysis.overallScore,
          message: text.substring(0, 100),
          explanation: analysis.explanation,
          recommendations: risk.recommendations,
        });
      } catch (err) {
        logger.warn('Notification failed (non-critical):', err);
      }
    }

    res.json({
      success: true,
      data: {
        id: threat._id,
        threatTypes: analysis.threatTypes,
        overallScore: analysis.overallScore,
        riskLevel: analysis.riskLevel,
        confidence: analysis.confidence,
        evidence: analysis.evidence,
        explanation: analysis.explanation,
        recommendations: risk.recommendations,
      },
    });
  } catch (error) {
    next(error);
  }
});

/** POST /api/threats/simulate — Simulate a threat (Demo Mode) */
router.post('/simulate', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { type } = req.body; // 'phishing' | 'malware' | 'unsafe_website'
    const userId = (req as any).user.id;

    const ChildModel = (await import('../models/Child.js')).default;
    const UserModel = (await import('../models/User.js')).default;

    let childProfile = await ChildModel.findOne({ userAccount: userId });
    let parentId = null;

    if (!childProfile) {
      childProfile = await ChildModel.findOne({ parent: userId });
      parentId = userId;
    } else {
      parentId = childProfile.parent;
    }

    if (!childProfile || !parentId) {
      res.status(404).json({ success: false, error: { message: 'Child profile or parent not found', code: 'NOT_FOUND', statusCode: 404 } });
      return;
    }

    let threatType = '';
    let url = '';
    let severity: 'high' | 'moderate' | 'critical' | 'low' | 'safe' = 'high';

    if (type === 'phishing') {
      threatType = 'Phishing Attempt';
      url = 'http://login-verify-security.com/secure';
      severity = 'critical';
    } else if (type === 'malware') {
      threatType = 'Malware Download';
      url = 'http://free-games-download.net/install.exe';
      severity = 'high';
    } else {
      threatType = 'Unsafe Website';
      url = 'http://unsecured-gambling-site.com';
      severity = 'moderate';
    }

    const threat = await Threat.create({
      analyzedText: `Simulated ${threatType} at ${url}`,
      source: 'manual',
      platform: url,
      threatTypes: [threatType],
      overallScore: 90,
      riskLevel: severity,
      aiAnalysis: {
        categories: { [threatType]: 90 },
        confidence: 100,
        evidence: ['Simulated by user'],
        explanation: `A simulated ${threatType.toLowerCase()} was detected.`,
        recommendations: ['Review activity and discuss safe browsing practices.'],
      },
      child: childProfile._id,
      analyzedBy: userId,
    });

    const alert = await Alert.create({
      child: childProfile._id,
      parent: parentId,
      threatType: threatType,
      severity: severity,
      riskScore: 90,
      platform: url,
      message: `Simulated ${threatType} at ${url}`,
      aiExplanation: `A simulated ${threatType.toLowerCase()} was detected.`,
      evidence: ['Simulated by user'],
      recommendations: ['Review activity and discuss safe browsing practices.'],
      status: 'active',
    });

    childProfile.totalThreats += 1;
    childProfile.activeAlerts += 1;
    await childProfile.save();

    const parentUser = await UserModel.findById(parentId);
    if (parentUser) {
      await notificationService.sendAlert({
        parentEmail: parentUser.email,
        parentPhone: parentUser.phone,
        parentName: parentUser.name,
        childName: childProfile.name,
        platform: url,
        threatType: threatType,
        severity: severity,
        riskScore: 90,
        message: `Simulated ${threatType} at ${url}`,
        explanation: `A simulated ${threatType.toLowerCase()} was detected.`,
        recommendations: ['Review activity and discuss safe browsing practices.'],
      });
    }

    res.json({ success: true, data: { threat, alert } });
  } catch (error) {
    next(error);
  }
});

/** GET /api/threats/stats — Threat statistics */
router.get('/stats', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const threats = await Threat.find({ analyzedBy: userId });

    const byType: Record<string, number> = {};
    const byRisk: Record<string, number> = {};
    let totalScore = 0;

    threats.forEach((t) => {
      t.threatTypes.forEach((type: string) => { byType[type] = (byType[type] || 0) + 1; });
      byRisk[t.riskLevel] = (byRisk[t.riskLevel] || 0) + 1;
      totalScore += t.overallScore;
    });

    // Weekly trend (last 7 days)
    const weeklyTrend: number[] = [];
    for (let i = 6; i >= 0; i--) {
      const dayStart = new Date(); dayStart.setDate(dayStart.getDate() - i); dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(dayStart); dayEnd.setDate(dayEnd.getDate() + 1);
      const count = threats.filter(t => { const d = new Date(t.createdAt); return d >= dayStart && d < dayEnd; }).length;
      weeklyTrend.push(count);
    }

    res.json({
      success: true,
      data: {
        totalThreats: threats.length,
        byType, byRisk,
        averageScore: threats.length > 0 ? Math.round(totalScore / threats.length) : 0,
        weeklyTrend,
      },
    });
  } catch (error) { next(error); }
});

/** GET /api/threats/history — Paginated threat history */
router.get('/history', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const userId = (req as any).user.id;

    const query: any = { analyzedBy: userId };
    if (req.query.riskLevel) query.riskLevel = req.query.riskLevel;
    if (req.query.childId) query.child = req.query.childId;

    const total = await Threat.countDocuments(query);
    const threats = await Threat.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('child', 'name');

    res.json({ success: true, data: { threats, total, page, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
});

/** GET /api/threats/:id — Single threat detail */
router.get('/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const threat = await Threat.findById(req.params.id).populate('child', 'name');
    if (!threat) {
      res.status(404).json({ success: false, error: { message: 'Threat not found', code: 'NOT_FOUND', statusCode: 404 } });
      return;
    }
    res.json({ success: true, data: threat });
  } catch (error) { next(error); }
});

export default router;
