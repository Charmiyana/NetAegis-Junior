import { Router, Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AuditLog from '../models/AuditLog.js';
import { authenticate } from '../middleware/auth.js';
import { env } from '../config/environment.js';
import { logger } from '../utils/logger.js';

const router = Router();

/** POST /api/auth/register */
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, role, phone } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ success: false, error: { message: 'Name, email, and password are required', code: 'MISSING_FIELDS', statusCode: 400 } });
      return;
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(409).json({ success: false, error: { message: 'Email already registered', code: 'DUPLICATE_EMAIL', statusCode: 409 } });
      return;
    }

    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role: role || 'parent',
      phone: phone || '',
    });

    const accessToken = jwt.sign(
      { id: user._id, role: user.role },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRE as any }
    );

    const refreshToken = jwt.sign(
      { id: user._id },
      env.JWT_REFRESH_SECRET,
      { expiresIn: env.JWT_REFRESH_EXPIRE as any }
    );

    user.refreshTokens = [refreshToken];
    user.lastLogin = new Date();
    await user.save();

    await AuditLog.create({ user: user._id, action: 'REGISTER', resource: 'auth', details: `User registered as ${role || 'parent'}`, ipAddress: req.ip, userAgent: req.get('user-agent') });

    logger.info(`User registered: ${email}`);

    res.status(201).json({
      success: true,
      data: {
        user: { id: user._id, name: user.name, email: user.email, role: user.role },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
});

/** POST /api/auth/login */
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ success: false, error: { message: 'Email and password are required', code: 'MISSING_FIELDS', statusCode: 400 } });
      return;
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      res.status(401).json({ success: false, error: { message: 'Invalid credentials', code: 'INVALID_CREDENTIALS', statusCode: 401 } });
      return;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      res.status(401).json({ success: false, error: { message: 'Invalid credentials', code: 'INVALID_CREDENTIALS', statusCode: 401 } });
      return;
    }

    const accessToken = jwt.sign({ id: user._id, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRE as any });
    const refreshToken = jwt.sign({ id: user._id }, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRE as any });

    user.refreshTokens = [...(user.refreshTokens || []).slice(-4), refreshToken];
    user.lastLogin = new Date();
    await user.save();

    await AuditLog.create({ user: user._id, action: 'LOGIN', resource: 'auth', details: 'User logged in', ipAddress: req.ip, userAgent: req.get('user-agent') });

    res.json({
      success: true,
      data: {
        user: { id: user._id, name: user.name, email: user.email, role: user.role, avatar: user.avatar },
        accessToken,
        refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
});

/** POST /api/auth/refresh */
router.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ success: false, error: { message: 'Refresh token is required', code: 'MISSING_TOKEN', statusCode: 400 } });
      return;
    }

    const decoded = jwt.verify(refreshToken, env.JWT_REFRESH_SECRET) as any;
    const user = await User.findById(decoded.id);

    if (!user || !user.refreshTokens?.includes(refreshToken)) {
      res.status(401).json({ success: false, error: { message: 'Invalid refresh token', code: 'INVALID_TOKEN', statusCode: 401 } });
      return;
    }

    const newAccessToken = jwt.sign({ id: user._id, role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRE as any });
    const newRefreshToken = jwt.sign({ id: user._id }, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRE as any });

    user.refreshTokens = user.refreshTokens.filter((t: string) => t !== refreshToken);
    user.refreshTokens.push(newRefreshToken);
    await user.save();

    res.json({ success: true, data: { accessToken: newAccessToken, refreshToken: newRefreshToken } });
  } catch (error) {
    res.status(401).json({ success: false, error: { message: 'Invalid or expired refresh token', code: 'INVALID_TOKEN', statusCode: 401 } });
  }
});

/** POST /api/auth/logout */
router.post('/logout', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = req.body;
    const user = await User.findById((req as any).user.id);
    if (user && refreshToken) {
      user.refreshTokens = (user.refreshTokens || []).filter((t: string) => t !== refreshToken);
      await user.save();
    }
    res.json({ success: true, data: { message: 'Logged out successfully' } });
  } catch (error) {
    next(error);
  }
});

/** GET /api/auth/me */
router.get('/me', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await User.findById((req as any).user.id).select('-password -refreshTokens').populate('children');
    if (!user) {
      res.status(404).json({ success: false, error: { message: 'User not found', code: 'NOT_FOUND', statusCode: 404 } });
      return;
    }
    res.json({ success: true, data: { user } });
  } catch (error) {
    next(error);
  }
});

export default router;
