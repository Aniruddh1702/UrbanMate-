export enum ReportTargetType {
  ACCOMMODATION = 'accommodation',
  SERVICE = 'service',
  USER = 'user',
  GENERAL_SAFETY = 'general_safety',
}

export enum ReportReason {
  FAKE_LISTING = 'fake_listing',
  MISLEADING_PHOTOS = 'misleading_photos',
  DEPOSIT_FRAUD = 'deposit_fraud',
  HARASSMENT = 'harassment',
  UNHYGIENIC_CONDITIONS = 'unhygienic_conditions',
  OTHER = 'other',
}

export enum ReportStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  RESOLVED = 'resolved',
  DISMISSED = 'dismissed',
}

export interface ReportDTO {
  id: string;
  reporterId: string;
  targetType: ReportTargetType;
  targetId?: string;
  reason: ReportReason;
  description: string;
  status: ReportStatus;
  moderatorNotes?: string;
  resolvedById?: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

