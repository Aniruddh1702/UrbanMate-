import jwt, { SignOptions } from 'jsonwebtoken';
import { UserSessionPayload } from '@urbanmate/shared';
import { env } from '../config/env.js';
import { AppError } from './errors.js';

export interface TokenPayload extends UserSessionPayload {
  tokenType: 'access' | 'refresh';
}

export const signAccessToken = (user: UserSessionPayload): string => {
  const payload: TokenPayload = {
    ...user,
    tokenType: 'access',
  };

  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as unknown as number,
  };

  return jwt.sign(payload, env.JWT_SECRET, options);
};

export const signRefreshToken = (user: UserSessionPayload): string => {
  const payload: TokenPayload = {
    ...user,
    tokenType: 'refresh',
  };

  const options: SignOptions = {
    expiresIn: env.REFRESH_TOKEN_EXPIRES_IN as unknown as number,
  };

  return jwt.sign(payload, env.REFRESH_TOKEN_SECRET, options);
};

export const verifyAccessToken = (token: string): TokenPayload => {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    if (decoded.tokenType !== 'access') {
      throw AppError.unauthorized('Invalid token type');
    }
    return decoded;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (error instanceof jwt.TokenExpiredError) {
      throw AppError.unauthorized('Access token has expired');
    }
    throw AppError.unauthorized('Invalid access token');
  }
};

export const verifyRefreshToken = (token: string): TokenPayload => {
  try {
    const decoded = jwt.verify(token, env.REFRESH_TOKEN_SECRET) as TokenPayload;
    if (decoded.tokenType !== 'refresh') {
      throw AppError.unauthorized('Invalid token type');
    }
    return decoded;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    if (error instanceof jwt.TokenExpiredError) {
      throw AppError.unauthorized('Refresh token has expired');
    }
    throw AppError.unauthorized('Invalid refresh token');
  }
};

