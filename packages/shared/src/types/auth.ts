export enum UserRole {
  STUDENT = 'student',
  VERIFIED_STUDENT = 'verified_student',
  SERVICE_PROVIDER = 'service_provider',
  MODERATOR = 'moderator',
  ADMIN = 'admin',
}

export interface UserSessionPayload {
  userId: string;
  email: string;
  role: UserRole;
  isVerified: boolean;
}
