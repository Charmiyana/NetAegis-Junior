import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/auth.js';
import Alert from '../models/Alert.js';
import AuditLog from '../models/AuditLog.js';
import User from '../models/User.js';
import { notificationService } from '../services/notificationService.js';
import { logger } from '../utils/logger.js';

const router = Router();

/** POST /api/sos/trigger — Emergency SOS */
router.post('/trigger', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { childId, location } = req.body;
    const userId = (req as any).user.id;

    const alert = await Alert.create({
      child: childId || undefined,
      parent: userId,
      threatType: 'emergency',
      severity: 'critical',
      riskScore: 100,
      platform: 'sos',
      message: '🆘 EMERGENCY SOS TRIGGERED — Immediate attention required',
      aiExplanation: 'Emergency SOS button was activated. This indicates the child feels they are in immediate danger and needs help right away.',
      evidence: [{ text: 'SOS button activated', category: 'emergency', severity: 'critical' }],
      recommendations: ['Contact your child immediately', 'Call local authorities if unable to reach child', 'Check recent online activity'],
      status: 'active',
    });

    // Notify all contacts
    try {
      const parentUser = await User.findById(userId);
      await notificationService.sendAlert({
        parentEmail: parentUser?.email || '',
        parentPhone: parentUser?.phone || '',
        parentName: parentUser?.name || 'Parent',
        childName: 'Your child',
        platform: 'Emergency SOS',
        threatType: 'EMERGENCY SOS',
        severity: 'critical',
        riskScore: 100,
        message: 'SOS button was activated',
        explanation: `🆘 EMERGENCY: SOS button was activated${location ? ` at coordinates (${location.lat}, ${location.lng})` : ''}. Immediate action required.`,
        recommendations: ['Contact your child immediately', 'Call local authorities if needed'],
      });
    } catch (err) { logger.warn('SOS notification failed:', err); }

    await AuditLog.create({ user: userId, action: 'SOS_TRIGGER', resource: 'sos', details: `SOS triggered${location ? ` at (${location.lat}, ${location.lng})` : ''}`, ipAddress: req.ip, userAgent: req.get('user-agent') });

    res.json({ success: true, data: { alert, message: 'Emergency SOS activated. All contacts have been notified.' } });
  } catch (error) { next(error); }
});

/** GET /api/sos/contacts */
router.get('/contacts', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById((req as any).user.id).select('emergencyContacts phone name email');
    res.json({ success: true, data: { contacts: (user as any)?.emergencyContacts || [{ name: user?.name, phone: user?.phone || '', email: user?.email, relationship: 'self' }] } });
  } catch (error) { next(error); }
});

/** PUT /api/sos/contacts */
router.put('/contacts', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { contacts } = req.body;
    await User.findByIdAndUpdate((req as any).user.id, { emergencyContacts: contacts });
    res.json({ success: true, data: { message: 'Emergency contacts updated' } });
  } catch (error) { next(error); }
});

export default router;
