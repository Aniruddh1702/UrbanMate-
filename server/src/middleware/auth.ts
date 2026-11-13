import { Request, Response, NextFunction } from 'express';
import { UserRole, UserSessionPayload } from '@urbanmate/shared';
import { AppError } from '../utils/errors.js';
import { verifyAccessToken } from '../utils/token.js';

// Extend Express Request type
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: UserSessionPayload;
    }
  }
}

export const authenticate = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw AppError.unauthorized('Authentication token missing or invalid');
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    throw AppError.unauthorized('Authentication token missing');
  }

  const payload = verifyAccessToken(token);
  req.user = {
    userId: payload.userId,
    email: payload.email,
    role: payload.role,
    isVerified: payload.isVerified,
  };

  next();
};

export const optionalAuth = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return next();
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      userId: payload.userId,
      email: payload.email,
      role: payload.role,
      isVerified: payload.isVerified,
    };
  } catch {
    // If token invalid, proceed as guest without error
  }

  next();
};

export const requireRoles = (...roles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw AppError.unauthorized('Authentication required');
    }

    if (!roles.includes(req.user.role)) {
      throw AppError.forbidden(
        'You do not have permission to perform this operation'
      );
    }

    next();
  };
};

