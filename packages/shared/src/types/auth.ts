export enum UserRole {
  STUDENT = 'student',
  VERIFIED_STUDENT = 'verified_student',
  SERVICE_PROVIDER = 'service_provider',
  MODERATOR = 'moderator',
  ADMIN = 'admin',
}

export enum UserStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  BANNED = 'banned',
}

export interface UserSessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  isVerified: boolean;
}

export interface UserDTO {
  id: string;
  email: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  isEmailVerified: boolean;
  phoneNumber?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
}

export interface AuthResponseData {
  user: UserDTO;
  tokens: AuthTokens;
}
