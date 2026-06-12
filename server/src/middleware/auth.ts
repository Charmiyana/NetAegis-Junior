import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/environment';
import User from '../models/User';
import { logger } from '../utils/logger';

/* ------------------------------------------------------------------ */
/*  Extend Express Request to carry the authenticated user             */
/* ------------------------------------------------------------------ */
export interface AuthRequest extends Request {
  user?: InstanceType<typeof User>;
}

interface JwtPayload {
  id: string;
  role: string;
  iat: number;
  exp: number;
}

/* ------------------------------------------------------------------ */
/*  authenticate – verify Bearer token and attach user to req          */
/* ------------------------------------------------------------------ */

/**
 * Middleware that verifies the JWT access token from the `Authorization`
 * header and attaches the corresponding user document to `req.user`.
 */
export async function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.',
      });
      return;
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access denied. Malformed authorization header.',
      });
      return;
    }

    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    const user = await User.findById(decoded.id).select('-password -refreshTokens');

    if (!user) {
      res.status(401).json({
        success: false,
        message: 'User belonging to this token no longer exists.',
      });
      return;
    }

    if (!user.isActive) {
      res.status(401).json({
        success: false,
        message: 'This account has been deactivated.',
      });
      return;
    }

    req.user = user;
    next();
  } catch (err: unknown) {
    const error = err as Error;
    logger.warn(`Auth middleware error: ${error.message}`);

    if (error.name === 'TokenExpiredError') {
      res.status(401).json({
        success: false,
        message: 'Token has expired. Please refresh your token.',
        code: 'TOKEN_EXPIRED',
      });
      return;
    }

    if (error.name === 'JsonWebTokenError') {
      res.status(401).json({
        success: false,
        message: 'Invalid token.',
        code: 'INVALID_TOKEN',
      });
      return;
    }

    res.status(500).json({
      success: false,
      message: 'Internal server error during authentication.',
    });
  }
}

/* ------------------------------------------------------------------ */
/*  authorize – role-based access control                              */
/* ------------------------------------------------------------------ */

type Role = 'parent' | 'teacher' | 'child' | 'admin';

/**
 * Factory that returns middleware enforcing role-based access.
 *
 * @example
 * ```ts
 * router.get('/admin-only', authenticate, authorize('admin'), handler);
 * ```
 */
export function authorize(...roles: Role[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: 'Authentication required.',
      });
      return;
    }

    if (!roles.includes(req.user.role as Role)) {
      res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this resource.`,
      });
      return;
    }

    next();
  };
}

export default { authenticate, authorize };
