import argon2 from 'argon2';
import { User, IUser } from '../models/User.js';
import { RegisterInput, UserDTO, UserRole, UserStatus } from '@urbanmate/shared';

export class UserRepository {
  async findByEmail(email: string, includeSecrets = false): Promise<IUser | null> {
    const query = User.findOne({ email: email.toLowerCase().trim() });
    if (includeSecrets) {
      query.select('+refreshTokenHash');
    }
    return query.exec();
  }

  async findById(id: string, includeSecrets = false): Promise<IUser | null> {
    const query = User.findById(id);
    if (includeSecrets) {
      query.select('+refreshTokenHash');
    }
    return query.exec();
  }

  async create(data: RegisterInput & { passwordHash: string }): Promise<IUser> {
    const user = new User({
      email: data.email.toLowerCase().trim(),
      passwordHash: data.passwordHash,
      fullName: data.fullName.trim(),
      role: data.role || UserRole.STUDENT,
      status: UserStatus.ACTIVE,
      phoneNumber: data.phoneNumber,
    });
    return user.save();
  }

  async updateRefreshToken(userId: string, token: string | null): Promise<void> {
    if (token) {
      const hash = await argon2.hash(token, {
        type: argon2.argon2id,
        memoryCost: 2 ** 14,
        timeCost: 2,
      });
      await User.findByIdAndUpdate(userId, { refreshTokenHash: hash }).exec();
    } else {
      await User.findByIdAndUpdate(userId, { $unset: { refreshTokenHash: 1 } }).exec();
    }
  }

  async verifyStoredRefreshToken(userId: string, candidateToken: string): Promise<boolean> {
    const user = await this.findById(userId, true);
    if (!user || !user.refreshTokenHash) {
      return false;
    }
    return argon2.verify(user.refreshTokenHash, candidateToken);
  }

  toDTO(user: IUser): UserDTO {
    return {
      id: user._id.toString(),
      email: user.email,
      fullName: user.fullName,
      role: user.role,
      status: user.status,
      isEmailVerified: user.isEmailVerified,
      phoneNumber: user.phoneNumber,
      createdAt: user.createdAt.toISOString(),
      updatedAt: user.updatedAt.toISOString(),
    };
  }
}

export const userRepository = new UserRepository();

