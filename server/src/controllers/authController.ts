import { Request, Response, NextFunction } from 'express';
import { ApiResponseSuccess, AuthResponseData, UserDTO } from '@urbanmate/shared';
import { authService, AuthService } from '../services/authService.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

const REFRESH_COOKIE_NAME = 'refreshToken';

const setRefreshCookie = (res: Response, token: string): void => {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: `${env.API_PREFIX}/auth`,
  });
};

const clearRefreshCookie = (res: Response): void => {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: `${env.API_PREFIX}/auth`,
  });
};

export class AuthController {
  constructor(private readonly service: AuthService = authService) {}

  register = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.register(req.body);

      if (result.tokens.refreshToken) {
        setRefreshCookie(res, result.tokens.refreshToken);
      }

      const response: ApiResponseSuccess<AuthResponseData> = {
        success: true,
        data: {
          user: result.user,
          tokens: {
            accessToken: result.tokens.accessToken,
          },
        },
      };

      res.status(201).json(response);
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const result = await this.service.login(req.body);

      if (result.tokens.refreshToken) {
        setRefreshCookie(res, result.tokens.refreshToken);
      }

      const response: ApiResponseSuccess<AuthResponseData> = {
        success: true,
        data: {
          user: result.user,
          tokens: {
            accessToken: result.tokens.accessToken,
          },
        },
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  refresh = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const candidateToken =
        (req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined) ||
        (req.body?.refreshToken as string | undefined);

      if (!candidateToken) {
        throw AppError.unauthorized('Refresh token is required');
      }

      const newTokens = await this.service.refreshTokens(candidateToken);

      if (newTokens.refreshToken) {
        setRefreshCookie(res, newTokens.refreshToken);
      }

      const response: ApiResponseSuccess<{ accessToken: string }> = {
        success: true,
        data: {
          accessToken: newTokens.accessToken,
        },
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (req.user) {
        await this.service.logout(req.user.userId);
      }
      clearRefreshCookie(res);

      const response: ApiResponseSuccess<{ message: string }> = {
        success: true,
        data: {
          message: 'Successfully logged out',
        },
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw AppError.unauthorized('Authentication required');
      }

      const user = await this.service.getCurrentUser(req.user.userId);

      const response: ApiResponseSuccess<UserDTO> = {
        success: true,
        data: user,
      };

      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };

  requestOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email } = req.body;
      if (!email) {
        throw AppError.badRequest('Student email is required');
      }
      const result = await this.service.requestPasswordResetOtp(email);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  };

  verifyOtp = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, otp } = req.body;
      if (!email || !otp) {
        throw AppError.badRequest('Email and 6-digit OTP code are required');
      }
      const result = await this.service.verifyPasswordResetOtp(email, otp);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { email, newPassword, resetToken } = req.body;
      if (!email || !newPassword) {
        throw AppError.badRequest('Email and new password are required');
      }
      const result = await this.service.resetPassword(email, newPassword, resetToken);
      const response: ApiResponseSuccess<{ message: string }> = {
        success: true,
        data: result,
      };
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  };
}

export const authController = new AuthController();
