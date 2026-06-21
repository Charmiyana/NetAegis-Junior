import { Router, Request, Response, NextFunction } from 'express';
import User from '../models/User.js';
import Child from '../models/Child.js';
import AuditLog from '../models/AuditLog.js';
import { authenticate } from '../middleware/auth.js';
import { env } from '../config/environment.js';
import { logger } from '../utils/logger.js';
import jwt from 'jsonwebtoken';

const router = Router();

/** POST /api/auth/register */
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, email, password, role, phone, parentEmail, age } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ success: false, error: { message: 'Name, email, and password are required', code: 'MISSING_FIELDS', statusCode: 400 } });
      return;
    }

    if (role === 'child' && !parentEmail) {
      res.status(400).json({ success: false, error: { message: 'Parent email is required for child registration', code: 'MISSING_PARENT_EMAIL', statusCode: 400 } });
      return;
    }

    let parentUser = null;
    if (role === 'child') {
      parentUser = await User.findOne({ email: parentEmail.toLowerCase(), role: 'parent' });
      if (!parentUser) {
        res.status(404).json({ success: false, error: { message: 'Parent account not found. Please ask your parent to register first.', code: 'PARENT_NOT_FOUND', statusCode: 404 } });
        return;
      }
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      res.status(409).json({ success: false, error: { message: 'Email already registered', code: 'DUPLICATE_EMAIL', statusCode: 409 } });
      return;
    }

    // Create user (password is automatically hashed by User model pre-save hook)
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: role || 'parent',
      parentEmail: role === 'child' ? parentEmail.toLowerCase() : undefined,
      phone: phone || '',
      lastLogin: new Date()
    });

    if (role === 'child' && parentUser) {
      const childProfile = await Child.create({
        name: user.name,
        age: age || 12,
        parent: parentUser._id,
        userAccount: user._id,
        platforms: ['other'],
      });
      parentUser.children.push(childProfile._id as any);
      await parentUser.save();
    }

    const accessToken = user.generateAuthToken();
    const refreshToken = await user.generateRefreshToken();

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

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      res.status(401).json({ success: false, error: { message: 'Invalid credentials', code: 'INVALID_CREDENTIALS', statusCode: 401 } });
      return;
    }

    user.lastLogin = new Date();
    await user.save();

    const accessToken = user.generateAuthToken();
    const refreshToken = await user.generateRefreshToken();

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

    if (!user || !user.refreshTokens?.some((t: any) => t.token === refreshToken)) {
      res.status(401).json({ success: false, error: { message: 'Invalid refresh token', code: 'INVALID_TOKEN', statusCode: 401 } });
      return;
    }

    user.refreshTokens = (user.refreshTokens as any).filter((t: any) => t.token !== refreshToken);
    
    const newAccessToken = user.generateAuthToken();
    const newRefreshToken = await user.generateRefreshToken();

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
      user.refreshTokens = (user.refreshTokens as any).filter((t: any) => t.token !== refreshToken);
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
