import {
  AuthResponseData,
  AuthTokens,
  LoginInput,
  RegisterInput,
  UserDTO,
  UserRole,
  UserSessionPayload,
  UserStatus,
} from '@urbanmate/shared';
import { User } from '../models/User.js';
import { userRepository, UserRepository } from '../repositories/userRepository.js';
import { AppError } from '../utils/errors.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/token.js';

export class AuthService {
  constructor(private readonly userRepo: UserRepository = userRepository) {}

  async register(input: RegisterInput): Promise<AuthResponseData> {
    const existingUser = await this.userRepo.findByEmail(input.email);
    if (existingUser) {
      throw AppError.conflict('An account with this email already exists');
    }

    const passwordHash = await User.hashPassword(input.password);

    const user = await this.userRepo.create({
      ...input,
      passwordHash,
      role: input.role || UserRole.STUDENT,
    });

    const sessionPayload: UserSessionPayload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      isVerified: user.isEmailVerified,
    };

    const accessToken = signAccessToken(sessionPayload);
    const refreshToken = signRefreshToken(sessionPayload);

    await this.userRepo.updateRefreshToken(sessionPayload.userId, refreshToken);

    return {
      user: this.userRepo.toDTO(user),
      tokens: { accessToken, refreshToken },
    };
  }

  async login(input: LoginInput): Promise<AuthResponseData> {
    const user = await this.userRepo.findByEmail(input.email);
    if (!user) {
      throw AppError.unauthorized('Invalid email or password');
    }

    if (user.status !== UserStatus.ACTIVE) {
      throw AppError.forbidden('Your account has been suspended or deactivated');
    }

    const isMatch = await user.comparePassword(input.password);
    if (!isMatch) {
      throw AppError.unauthorized('Invalid email or password');
    }

    const sessionPayload: UserSessionPayload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      isVerified: user.isEmailVerified,
    };

    const accessToken = signAccessToken(sessionPayload);
    const refreshToken = signRefreshToken(sessionPayload);

    await this.userRepo.updateRefreshToken(sessionPayload.userId, refreshToken);

    return {
      user: this.userRepo.toDTO(user),
      tokens: { accessToken, refreshToken },
    };
  }

  async refreshTokens(candidateRefreshToken: string): Promise<AuthTokens> {
    const payload = verifyRefreshToken(candidateRefreshToken);

    const isValid = await this.userRepo.verifyStoredRefreshToken(
      payload.userId,
      candidateRefreshToken
    );

    if (!isValid) {
      // Possible token reuse / replay attack. Invalidate stored token.
      await this.userRepo.updateRefreshToken(payload.userId, null);
      throw AppError.unauthorized('Invalid or revoked refresh token. Please sign in again.');
    }

    const user = await this.userRepo.findById(payload.userId);
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw AppError.unauthorized('User not found or account inactive');
    }

    const sessionPayload: UserSessionPayload = {
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      isVerified: user.isEmailVerified,
    };

    // Rotate refresh token
    const newAccessToken = signAccessToken(sessionPayload);
    const newRefreshToken = signRefreshToken(sessionPayload);

    await this.userRepo.updateRefreshToken(user._id.toString(), newRefreshToken);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(userId: string): Promise<void> {
    await this.userRepo.updateRefreshToken(userId, null);
  }

  async getCurrentUser(userId: string): Promise<UserDTO> {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw AppError.notFound('User account not found');
    }
    return this.userRepo.toDTO(user);
  }
}

export const authService = new AuthService();

