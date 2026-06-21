import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
export interface AuthRequest extends Request {
    user?: InstanceType<typeof User>;
}
/**
 * Middleware that verifies the JWT access token from the `Authorization`
 * header and attaches the corresponding user document to `req.user`.
 */
export declare function authenticate(req: AuthRequest, res: Response, next: NextFunction): Promise<void>;
type Role = 'parent' | 'teacher' | 'child' | 'admin';
/**
 * Factory that returns middleware enforcing role-based access.
 *
 * @example
 * ```ts
 * router.get('/admin-only', authenticate, authorize('admin'), handler);
 * ```
 */
export declare function authorize(...roles: Role[]): (req: AuthRequest, res: Response, next: NextFunction) => void;
declare const _default: {
    authenticate: typeof authenticate;
    authorize: typeof authorize;
};
export default _default;
//# sourceMappingURL=auth.d.ts.map