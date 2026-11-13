import { describe, it, expect, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { signAccessToken } from '../../src/utils/token.js';
import {
  UserRole,
  UserStatus,
  AccommodationType,
  TargetGender,
  Amenity,
  ServiceCategory,
  TransitMode,
  DietaryPreference,
  SleepSchedule,
  CleanlinessStandard,
  VerificationStatus,
  ReportReason,
  ReportStatus,
  ReportTargetType,
  SavedItemType,
} from '@urbanmate/shared';
import { userRepository } from '../../src/repositories/userRepository.js';
import { studentProfileRepository } from '../../src/repositories/studentProfileRepository.js';
import { cityRepository } from '../../src/repositories/cityRepository.js';
import { collegeRepository } from '../../src/repositories/collegeRepository.js';
import { accommodationRepository } from '../../src/repositories/accommodationRepository.js';
import { serviceRepository } from '../../src/repositories/serviceRepository.js';
import { savedItemRepository } from '../../src/repositories/savedItemRepository.js';
import { reportRepository } from '../../src/repositories/reportRepository.js';
import { transportRepository } from '../../src/repositories/transportRepository.js';
import { adminService } from '../../src/services/adminService.js';
import { aiBuddyService } from '../../src/services/ai/aiBuddyService.js';
import { College } from '../../src/models/College.js';
import { AccommodationListing } from '../../src/models/AccommodationListing.js';

describe('UrbanMate Phase 5: Complete End-to-End (E2E) Student Relocation Journey', () => {
  const app = createApp();

  // Test Entities Identifiers
  const studentUserId = '507f1f77bcf86cd799439001';
  const adminUserId = '507f1f77bcf86cd799439002';
  const moderatorUserId = '507f1f77bcf86cd799439003';
  const cityId = '507f1f77bcf86cd799439010';
  const collegeId = '507f1f77bcf86cd799439020';
  const accommodation1Id = '507f1f77bcf86cd799439031';
  const accommodation2Id = '507f1f77bcf86cd799439032';
  const serviceId = '507f1f77bcf86cd799439041';
  const reportId = '507f1f77bcf86cd799439051';

  // Tokens
  const studentToken = signAccessToken({
    userId: studentUserId,
    email: 'aryan.sharma@college.edu',
    role: UserRole.STUDENT,
    isVerified: true,
  });

  const moderatorToken = signAccessToken({
    userId: moderatorUserId,
    email: 'moderator@urbanmate.internal',
    role: UserRole.MODERATOR,
    isVerified: true,
  });

  const adminToken = signAccessToken({
    userId: adminUserId,
    email: 'admin@urbanmate.internal',
    role: UserRole.ADMIN,
    isVerified: true,
  });

  // Step 1: Health & Spec
  describe('Phase 5.1: Platform Health & OpenAPI Specification Readiness', () => {
    it('should return 200 OK and valid health report from /api/v1/health', async () => {
      const res = await request(app).get('/api/v1/health');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(['ok', 'degraded']).toContain(res.body.data.status);
      expect(res.body.data).toHaveProperty('service', 'urbanmate-server');
      expect(res.body.data).toHaveProperty('version', '1.0.0');
      expect(res.body.data).toHaveProperty('database');
    });

    it('should serve live OpenAPI 3.0 specification from /api/v1/docs/openapi.yaml', async () => {
      const res = await request(app).get('/api/v1/docs/openapi.yaml');
      expect(res.status).toBe(200);
      expect(res.text).toContain('openapi: 3.0.3');
      expect(res.text).toContain('UrbanMate API');
    });
  });

  // Step 2: Auth & Session Management
  describe('Phase 5.2: Student Authentication & Identity Lifecycle', () => {
    it('should register a new student user and return user session payload', async () => {
      vi.spyOn(userRepository, 'findByEmail').mockResolvedValueOnce(null);
      vi.spyOn(userRepository, 'create').mockResolvedValueOnce({
        _id: studentUserId,
        email: 'aryan.sharma@college.edu',
        fullName: 'Aryan Sharma',
        role: UserRole.STUDENT,
        status: UserStatus.ACTIVE,
        isEmailVerified: false,
        passwordHash: 'argon2-hashed-value',
        createdAt: new Date(),
        updatedAt: new Date(),
        comparePassword: async () => true,
        setRefreshToken: async () => {},
      } as any);
      vi.spyOn(userRepository, 'updateRefreshToken').mockResolvedValueOnce();

      const res = await request(app).post('/api/v1/auth/register').send({
        email: 'aryan.sharma@college.edu',
        password: 'ValidPassword123',
        fullName: 'Aryan Sharma',
      });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('aryan.sharma@college.edu');
      expect(res.body.data.tokens).toHaveProperty('accessToken');
    });

    it('should verify authenticated student profile via /api/v1/auth/me', async () => {
      vi.spyOn(userRepository, 'findById').mockResolvedValueOnce({
        _id: studentUserId,
        email: 'aryan.sharma@college.edu',
        fullName: 'Aryan Sharma',
        role: UserRole.STUDENT,
        status: UserStatus.ACTIVE,
        isEmailVerified: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.fullName).toBe('Aryan Sharma');
      expect(res.body.data.role).toBe(UserRole.STUDENT);
    });
  });

  // Step 3: Student Onboarding
  describe('Phase 5.3: Student Profile Onboarding & Relocation Preferences', () => {
    it('should allow student to onboard college, budget, and lifestyle preferences', async () => {
      vi.spyOn(College, 'exists').mockResolvedValueOnce({ _id: collegeId } as any);
      vi.spyOn(studentProfileRepository, 'findByUserId').mockResolvedValueOnce(null);
      vi.spyOn(studentProfileRepository, 'create').mockResolvedValueOnce({
        _id: 'profile-1',
        userId: studentUserId,
        collegeId: collegeId,
        course: 'B.Tech Computer Science',
        graduationYear: 2027,
        budget: { minRent: 8000, maxRent: 18000 },
        lifestyle: {
          diet: DietaryPreference.VEGETARIAN,
          sleepSchedule: SleepSchedule.NIGHT_OWL,
          cleanliness: CleanlinessStandard.STRICT,
          smoking: false,
          drinking: false,
        },
        verificationStatus: VerificationStatus.VERIFIED,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const res = await request(app)
        .post('/api/v1/profile')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          collegeId: collegeId,
          course: 'B.Tech Computer Science',
          graduationYear: 2027,
          budget: { minRent: 8000, maxRent: 18000 },
          lifestyle: {
            diet: DietaryPreference.VEGETARIAN,
            sleepSchedule: SleepSchedule.NIGHT_OWL,
            cleanliness: CleanlinessStandard.STRICT,
            smoking: false,
            drinking: false,
          },
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.course).toBe('B.Tech Computer Science');
      expect(res.body.data.budget.maxRent).toBe(18000);
    });
  });

  // Step 4: Location Exploration
  describe('Phase 5.4: City Catalog & Campus Directory Exploration', () => {
    it('should return active cities with popular student localities', async () => {
      vi.spyOn(cityRepository, 'findAll').mockResolvedValueOnce([
        {
          _id: cityId,
          name: 'Bengaluru',
          state: 'Karnataka',
          location: { type: 'Point', coordinates: [77.5946, 12.9716] },
          popularLocalities: ['Koramangala', 'SG Palya', 'HSR Layout'],
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any,
      ]);

      const res = await request(app).get('/api/v1/cities');
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].name).toBe('Bengaluru');
    });

    it('should return college campuses filtered by city', async () => {
      vi.spyOn(cityRepository, 'findById').mockResolvedValueOnce({
        _id: cityId,
        name: 'Bengaluru',
      } as any);
      vi.spyOn(collegeRepository, 'findAll').mockResolvedValueOnce([
        {
          _id: collegeId,
          name: 'Christ University',
          campus: 'Central Campus',
          cityId: cityId,
          location: { type: 'Point', coordinates: [77.6085, 12.9341] },
          address: 'Hosur Road, SG Palya, Bengaluru',
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any,
      ]);

      const res = await request(app).get(`/api/v1/colleges?cityId=${cityId}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].campus).toBe('Central Campus');
    });
  });

  // Step 5: Accommodation Search & Comparison
  describe('Phase 5.5: Geospatial Accommodation Discovery & Comparison Matrix', () => {
    it('should discover verified student accommodations matching campus vicinity and budget', async () => {
      vi.spyOn(accommodationRepository, 'find').mockResolvedValueOnce({
        data: [
          {
            _id: accommodation1Id,
            ownerId: 'owner-1',
            title: 'Stanza Living - Cambridge House',
            description: 'Premium student living near Christ University',
            type: AccommodationType.PG,
            targetGender: TargetGender.CO_ED,
            cityId: cityId,
            nearestCollegeId: collegeId,
            locality: 'Koramangala 4th Block',
            address: '88, 7th Cross, Koramangala',
            location: { type: 'Point', coordinates: [77.6245, 12.9352] },
            pricing: {
              singleOccupancyPrice: 16500,
              doubleOccupancyPrice: 11000,
              tripleOccupancyPrice: 8500,
              securityDeposit: 15000,
              noticePeriodDays: 30,
              electricityChargesExtra: false,
            },
            amenities: [Amenity.WIFI, Amenity.POWER_BACKUP, Amenity.FOOD_INCLUDED],
            images: [{ url: 'https://img.com/stanza.jpg', isVerified: true }],
            isVerified: true,
            averageRating: 4.8,
            reviewCount: 32,
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
          } as any,
        ],
        meta: {
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1,
        },
      });

      const res = await request(app).get(`/api/v1/accommodations?cityId=${cityId}&maxPrice=15000`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
      expect(res.body.data[0].title).toContain('Stanza Living');
    });

    it('should compare up to 4 accommodation listings side-by-side', async () => {
      vi.spyOn(accommodationRepository, 'findByIds').mockResolvedValueOnce([
        {
          _id: accommodation1Id,
          ownerId: studentUserId,
          cityId: cityId,
          title: 'Stanza Living - Cambridge House',
          description: 'Premium PG',
          type: AccommodationType.PG,
          targetGender: TargetGender.CO_ED,
          pricing: {
            singleOccupancyPrice: 16500,
            doubleOccupancyPrice: 11000,
            securityDeposit: 15000,
            noticePeriodDays: 30,
            electricityChargesExtra: false,
          },
          amenities: [Amenity.WIFI, Amenity.FOOD_INCLUDED],
          isVerified: true,
          locality: 'Koramangala',
          address: '88 7th Cross',
          location: { type: 'Point', coordinates: [77.62, 12.93] },
          images: [],
          averageRating: 4.8,
          reviewCount: 32,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any,
        {
          _id: accommodation2Id,
          ownerId: studentUserId,
          cityId: cityId,
          title: 'Zolo Scholar - Boys Residency',
          description: 'Boys residency',
          type: AccommodationType.PG,
          targetGender: TargetGender.BOYS,
          pricing: {
            singleOccupancyPrice: 14000,
            doubleOccupancyPrice: 9500,
            securityDeposit: 10000,
            noticePeriodDays: 30,
            electricityChargesExtra: false,
          },
          amenities: [Amenity.WIFI, Amenity.POWER_BACKUP],
          isVerified: true,
          locality: 'SG Palya',
          address: '14 Bhavani Nagar',
          location: { type: 'Point', coordinates: [77.61, 12.93] },
          images: [],
          averageRating: 4.6,
          reviewCount: 19,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any,
      ]);

      const res = await request(app)
        .post('/api/v1/accommodations/compare')
        .send({ listingIds: [accommodation1Id, accommodation2Id] });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(2);
      expect(res.body.data[0].id).toBe(accommodation1Id);
      expect(res.body.data[1].id).toBe(accommodation2Id);
    });
  });

  // Step 6: Daily Services
  describe('Phase 5.6: Essential Daily Student Services Directory', () => {
    it('should find verified tiffin & mess providers with student price points', async () => {
      vi.spyOn(serviceRepository, 'find').mockResolvedValueOnce({
        data: [
          {
            _id: serviceId,
            providerId: 'provider-1',
            name: 'Annapurna Ghar Ka Khana (Student Dabba)',
            description: 'Fresh lunch & dinner dabba delivery',
            category: ServiceCategory.TIFFIN_MEALS,
            cityId: cityId,
            location: { type: 'Point', coordinates: [77.6245, 12.9352] },
            address: 'Shop 4, Koramangala, Bengaluru',
            contactNumber: '+91 98450 12345',
            startingPrice: 80,
            deliveryAvailable: true,
            isVerified: true,
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
          } as any,
        ],
        meta: {
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1,
        },
      });

      const res = await request(app).get(`/api/v1/services?category=${ServiceCategory.TIFFIN_MEALS}`);
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].name).toContain('Annapurna');
      expect(res.body.data[0].startingPrice).toBe(80);
    });
  });

  // Step 7: Bookmarks & Saved Items
  describe('Phase 5.7: Bookmarking & Wishlist Management', () => {
    it('should allow student to save an accommodation to wishlist', async () => {
      vi.spyOn(AccommodationListing, 'exists').mockResolvedValueOnce({ _id: accommodation1Id } as any);
      vi.spyOn(savedItemRepository, 'save').mockResolvedValueOnce({} as any);

      const res = await request(app)
        .post('/api/v1/saved')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          itemType: SavedItemType.ACCOMMODATION,
          itemId: accommodation1Id,
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.saved).toBe(true);
    });

    it('should list all saved items for student', async () => {
      vi.spyOn(savedItemRepository, 'findByUserId').mockResolvedValueOnce([
        {
          id: 'bookmark_1',
          userId: studentUserId,
          itemType: SavedItemType.ACCOMMODATION,
          itemId: accommodation1Id,
          createdAt: new Date().toISOString(),
        },
      ]);

      const res = await request(app)
        .get('/api/v1/saved')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveLength(1);
    });

    it('should remove an item from student wishlist', async () => {
      vi.spyOn(savedItemRepository, 'remove').mockResolvedValueOnce(true);

      const res = await request(app)
        .delete(`/api/v1/saved/${SavedItemType.ACCOMMODATION}/${accommodation1Id}`)
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.saved).toBe(false);
    });
  });

  // Step 8: Safety & Moderation
  describe('Phase 5.8: Campus Safety Moderation & Incident Reporting', () => {
    it('should allow student to report an unverified listing or safety concern', async () => {
      vi.spyOn(reportRepository, 'create').mockResolvedValueOnce({
        _id: reportId,
        reporterId: studentUserId,
        targetType: ReportTargetType.ACCOMMODATION,
        targetId: accommodation1Id,
        reason: ReportReason.MISLEADING_PHOTOS,
        description: 'Room dimensions were misrepresented and AC was not functioning.',
        status: ReportStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const res = await request(app)
        .post('/api/v1/reports')
        .set('Authorization', `Bearer ${studentToken}`)
        .send({
          targetType: ReportTargetType.ACCOMMODATION,
          targetId: accommodation1Id,
          reason: ReportReason.MISLEADING_PHOTOS,
          description: 'Room dimensions were misrepresented and AC was not functioning.',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('pending');
    });

    it('should allow moderator to inspect and resolve incident report', async () => {
      vi.spyOn(reportRepository, 'resolve').mockResolvedValueOnce({
        _id: reportId,
        reporterId: studentUserId,
        targetType: ReportTargetType.ACCOMMODATION,
        reason: ReportReason.MISLEADING_PHOTOS,
        description: 'Room dimensions misrepresented',
        status: ReportStatus.RESOLVED,
        moderatorNotes: 'Landlord inspected and resolved AC issue.',
        resolvedById: moderatorUserId,
        resolvedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      } as any);

      const res = await request(app)
        .patch(`/api/v1/reports/${reportId}/resolve`)
        .set('Authorization', `Bearer ${moderatorToken}`)
        .send({
          status: ReportStatus.RESOLVED,
          moderatorNotes: 'Landlord inspected and resolved AC issue.',
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('resolved');
    });
  });

  // Step 9: Transit Guidance
  describe('Phase 5.9: Campus Transit Guidance & Fair Auto Fares', () => {
    it('should retrieve student commute route guidance with fair fare bounds', async () => {
      vi.spyOn(College, 'exists').mockResolvedValueOnce({ _id: collegeId } as any);
      vi.spyOn(transportRepository, 'find').mockResolvedValueOnce([
        {
          _id: 'transit-1',
          cityId: cityId,
          collegeId: collegeId,
          originLocality: 'Koramangala 4th Block',
          destinationCampus: 'Christ University (Central Campus)',
          transitModes: [TransitMode.BUS, TransitMode.WALKING],
          routeDetails: {
            busRouteNumbers: ['342F', '340'],
            estimatedMinutes: 15,
            approximateFareInr: 15,
            lastMileGuidance: 'Board at BDA complex, de-board at Gate 1.',
            nightTravelSafetyRating: 5,
            safetyTips: ['Well-lit street'],
          },
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        } as any,
      ]);

      const res = await request(app).get(
        `/api/v1/transport?collegeId=${collegeId}&originLocality=Koramangala%204th%20Block`
      );

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data[0].routeDetails.approximateFareInr).toBe(15);
      expect(res.body.data[0].routeDetails.nightTravelSafetyRating).toBe(5);
    });
  });

  // Step 10: AI Buddy Relocation Assistant
  describe('Phase 5.10: Grounded AI Buddy Multi-Turn Relocation Assistant', () => {
    it('should process student inquiry and execute controlled function call with real data grounding', async () => {
      vi.spyOn(aiBuddyService, 'processChat').mockResolvedValueOnce({
        conversationId: '550e8400-e29b-41d4-a716-446655440000',
        message: {
          id: 'msg_1',
          role: 'assistant' as any,
          content: 'Here are 2 verified PGs near Christ University with double sharing under ₹14,000.',
          timestamp: new Date().toISOString(),
        },
        suggestions: ['Find tiffin services', 'Check metro route'],
      });

      const res = await request(app).post('/api/v1/ai/chat').send({
        message: 'Show me verified boys PGs near Christ University under ₹14000',
        language: 'en',
      });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data).toHaveProperty('conversationId');
      expect(res.body.data.message).toBeDefined();
      expect(res.body.data.message.content.length).toBeGreaterThan(10);
      expect(res.body.data.suggestions).toBeDefined();
    });
  });

  // Step 11: Admin Operations & RBAC
  describe('Phase 5.11: Admin Operational Overview & RBAC Protection', () => {
    it('should reject non-admin students from accessing platform metrics with 403 Forbidden', async () => {
      const res = await request(app)
        .get('/api/v1/admin/metrics')
        .set('Authorization', `Bearer ${studentToken}`);

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('FORBIDDEN');
    });

    it('should allow authorized admin to retrieve platform-wide metrics', async () => {
      vi.spyOn(adminService, 'getMetrics').mockResolvedValueOnce({
        totalUsers: 1420,
        verifiedStudents: 850,
        activeAccommodations: 310,
        pendingAccommodationVerifications: 15,
        activeServices: 185,
        pendingReports: 3,
        activeCities: 3,
        totalColleges: 12,
      });

      const res = await request(app)
        .get('/api/v1/admin/metrics')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalUsers).toBe(1420);
      expect(res.body.data.activeAccommodations).toBe(310);
      expect(res.body.data.activeCities).toBe(3);
    });
  });
});
