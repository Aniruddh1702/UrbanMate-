import { describe, it, expect, vi } from 'vitest';
import { Request, Response, NextFunction } from 'express';
import { authenticate, requireRoles } from '../../src/middleware/auth.js';
import { signAccessToken } from '../../src/utils/token.js';
import { UserRole, UserSessionPayload } from '@urbanmate/shared';
import { AppError } from '../../src/utils/errors.js';

describe('Auth Middleware', () => {
  const mockUser: UserSessionPayload = {
    userId: '507f1f77bcf86cd799439011',
    email: 'student@example.com',
    role: UserRole.STUDENT,
    isVerified: true,
  };

  const createMocks = (authHeader?: string) => {
    const req = {
      headers: {
        authorization: authHeader,
      },
      user: undefined,
    } as unknown as Request;

    const res = {} as Response;
    const next = vi.fn() as unknown as NextFunction;

    return { req, res, next };
  };

  describe('authenticate', () => {
    it('should attach user payload when valid Bearer token is provided', () => {
      const token = signAccessToken(mockUser);
      const { req, res, next } = createMocks(`Bearer ${token}`);

      authenticate(req, res, next);

      expect(req.user).toBeDefined();
      expect(req.user?.userId).toBe(mockUser.userId);
      expect(req.user?.role).toBe(UserRole.STUDENT);
      expect(next).toHaveBeenCalledTimes(1);
    });

    it('should throw unauthorized when Authorization header is missing', () => {
      const { req, res, next } = createMocks();

      expect(() => authenticate(req, res, next)).toThrow(AppError);
      expect(next).not.toHaveBeenCalled();
    });

    it('should throw unauthorized when header does not start with Bearer', () => {
      const { req, res, next } = createMocks('Basic somecredentials');

      expect(() => authenticate(req, res, next)).toThrow(AppError);
    });
  });

  describe('requireRoles', () => {
    it('should allow access when user has the required role', () => {
      const req = {
        user: { ...mockUser, role: UserRole.ADMIN },
      } as Request;
      const res = {} as Response;
      const next = vi.fn();

      const middleware = requireRoles(UserRole.ADMIN, UserRole.MODERATOR);
      middleware(req, res, next);

      expect(next).toHaveBeenCalledTimes(1);
    });

    it('should forbid access when user does not have the required role', () => {
      const req = {
        user: { ...mockUser, role: UserRole.STUDENT },
      } as Request;
      const res = {} as Response;
      const next = vi.fn();

      const middleware = requireRoles(UserRole.ADMIN);
      expect(() => middleware(req, res, next)).toThrow(AppError);
      expect(next).not.toHaveBeenCalled();
    });
  });
});

