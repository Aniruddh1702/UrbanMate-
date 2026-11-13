import { Schema, model, Document, Model } from 'mongoose';
import argon2 from 'argon2';
import { UserRole, UserStatus } from '@urbanmate/shared';

export interface IUser extends Document {
  email: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  isEmailVerified: boolean;
  phoneNumber?: string;
  refreshTokenHash?: string;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
  setRefreshToken(token: string | null): Promise<void>;
}

export interface IUserModel extends Model<IUser> {
  hashPassword(password: string): Promise<string>;
}

const userSchema = new Schema<IUser, IUserModel>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    role: {
      type: String,
      enum: Object.values(UserRole),
      default: UserRole.STUDENT,
      index: true,
    },
    status: {
      type: String,
      enum: Object.values(UserStatus),
      default: UserStatus.ACTIVE,
      index: true,
    },
    isEmailVerified: {
      type: Boolean,
      default: false,
    },
    phoneNumber: {
      type: String,
      trim: true,
    },
    refreshTokenHash: {
      type: String,
      select: false,
    },
  },
  {
    timestamps: true,
  }
);

userSchema.statics['hashPassword'] = async function (password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 2 ** 16,
    timeCost: 3,
  });
};

userSchema.methods['comparePassword'] = async function (
  candidatePassword: string
): Promise<boolean> {
  return argon2.verify(this['passwordHash'], candidatePassword);
};

userSchema.methods['setRefreshToken'] = async function (
  token: string | null
): Promise<void> {
  if (token) {
    this['refreshTokenHash'] = await argon2.hash(token, {
      type: argon2.argon2id,
      memoryCost: 2 ** 14,
      timeCost: 2,
    });
  } else {
    this['refreshTokenHash'] = undefined;
  }
  await this.save();
};

export const User = model<IUser, IUserModel>('User', userSchema);

