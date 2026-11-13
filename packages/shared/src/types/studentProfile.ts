export enum DietaryPreference {
  VEGETARIAN = 'vegetarian',
  NON_VEGETARIAN = 'non_vegetarian',
  JAIN = 'jain',
  VEGAN = 'vegan',
  ANY = 'any',
}

export enum SleepSchedule {
  EARLY_BIRD = 'early_bird',
  NIGHT_OWL = 'night_owl',
  FLEXIBLE = 'flexible',
}

export enum CleanlinessStandard {
  STRICT = 'strict',
  MODERATE = 'moderate',
  RELAXED = 'relaxed',
}

export enum VerificationStatus {
  UNVERIFIED = 'unverified',
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
}

export interface StudentLifestyle {
  diet: DietaryPreference;
  sleepSchedule: SleepSchedule;
  cleanliness: CleanlinessStandard;
  smoking: boolean;
  drinking: boolean;
}

export interface StudentBudget {
  minRent: number;
  maxRent: number;
}

export interface StudentProfileDTO {
  id: string;
  userId: string;
  collegeId?: string;
  collegeName?: string;
  course?: string;
  graduationYear?: number;
  budget?: StudentBudget;
  lifestyle?: StudentLifestyle;
  verificationStatus: VerificationStatus;
  idCardDocumentUrl?: string;
  createdAt: string;
  updatedAt: string;
}

