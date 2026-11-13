import { describe, it, expect } from 'vitest';
import {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
} from '../../src/utils/token.js';
import { UserRole, UserSessionPayload } from '@urbanmate/shared';
import { AppError } from '../../src/utils/errors.js';

describe('JWT Token Utilities', () => {
  const mockUser: UserSessionPayload = {
    userId: '507f1f77bcf86cd799439011',
    email: 'student@example.com',
    role: UserRole.STUDENT,
    isVerified: true,
  };

  it('should sign and verify a valid access token', () => {
    const token = signAccessToken(mockUser);
    expect(token).toBeDefined();

    const decoded = verifyAccessToken(token);
    expect(decoded.userId).toBe(mockUser.userId);
    expect(decoded.email).toBe(mockUser.email);
    expect(decoded.role).toBe(UserRole.STUDENT);
    expect(decoded.tokenType).toBe('access');
  });

  it('should sign and verify a valid refresh token', () => {
    const token = signRefreshToken(mockUser);
    expect(token).toBeDefined();

    const decoded = verifyRefreshToken(token);
    expect(decoded.userId).toBe(mockUser.userId);
    expect(decoded.tokenType).toBe('refresh');
  });

  it('should reject an access token when verified with verifyRefreshToken', () => {
    const accessToken = signAccessToken(mockUser);
    expect(() => verifyRefreshToken(accessToken)).toThrow(AppError);
  });

  it('should reject a refresh token when verified with verifyAccessToken', () => {
    const refreshToken = signRefreshToken(mockUser);
    expect(() => verifyAccessToken(refreshToken)).toThrow(AppError);
  });

  it('should reject a malformed token', () => {
    expect(() => verifyAccessToken('invalid.token.structure')).toThrow(AppError);
  });
});

