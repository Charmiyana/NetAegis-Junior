import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/auth.js';
import Alert from '../models/Alert.js';

const router = Router();

/** GET /api/alerts — List alerts with filters */
router.get('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const query: any = { parent: (req as any).user.id };
    if (req.query.severity) query.severity = req.query.severity;
    if (req.query.status) query.status = req.query.status;
    if (req.query.childId) query.child = req.query.childId;

    const total = await Alert.countDocuments(query);
    const alerts = await Alert.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit).populate('child', 'name');
    res.json({ success: true, data: { alerts, total, page, pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
});

/** GET /api/alerts/stats */
router.get('/stats', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.id;
    const total = await Alert.countDocuments({ parent: userId });
    const active = await Alert.countDocuments({ parent: userId, status: 'active' });
    const critical = await Alert.countDocuments({ parent: userId, severity: 'critical' });
    const high = await Alert.countDocuments({ parent: userId, severity: 'high' });
    const resolved = await Alert.countDocuments({ parent: userId, status: 'resolved' });
    res.json({ success: true, data: { total, active, critical, high, resolved } });
  } catch (error) { next(error); }
});

/** GET /api/alerts/:id */
router.get('/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const alert = await Alert.findById(req.params.id).populate('child', 'name');
    if (!alert) { res.status(404).json({ success: false, error: { message: 'Alert not found', code: 'NOT_FOUND', statusCode: 404 } }); return; }
    res.json({ success: true, data: alert });
  } catch (error) { next(error); }
});

/** PUT /api/alerts/:id/resolve */
router.put('/:id/resolve', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, { status: 'resolved', resolvedAt: new Date(), resolvedBy: (req as any).user.id, $set: { 'notes': req.body.notes || '' } }, { new: true });
    if (!alert) { res.status(404).json({ success: false, error: { message: 'Alert not found', code: 'NOT_FOUND', statusCode: 404 } }); return; }
    res.json({ success: true, data: alert });
  } catch (error) { next(error); }
});

/** PUT /api/alerts/:id/dismiss */
router.put('/:id/dismiss', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, { status: 'dismissed' }, { new: true });
    if (!alert) { res.status(404).json({ success: false, error: { message: 'Alert not found', code: 'NOT_FOUND', statusCode: 404 } }); return; }
    res.json({ success: true, data: alert });
  } catch (error) { next(error); }
});

export default router;
