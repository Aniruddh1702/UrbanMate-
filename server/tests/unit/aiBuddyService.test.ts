import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AIBuddyService } from '../../src/services/ai/aiBuddyService.js';
import { MockAIAdapter } from '../../src/services/ai/mockAdapter.js';
import { ToolExecutor } from '../../src/services/ai/toolRegistry.js';
import { accommodationService } from '../../src/services/accommodationService.js';
import { localServicesService } from '../../src/services/localServicesService.js';
import { transportService } from '../../src/services/transportService.js';

describe('AI Buddy Orchestration & Tool Execution', () => {
  let mockAdapter: MockAIAdapter;
  let toolExecutor: ToolExecutor;
  let service: AIBuddyService;

  beforeEach(() => {
    mockAdapter = new MockAIAdapter();
    toolExecutor = new ToolExecutor();
    service = new AIBuddyService(mockAdapter, toolExecutor);
  });

  describe('ToolExecutor', () => {
    it('should execute searchAccommodationListings tool call', async () => {
      vi.spyOn(accommodationService, 'searchAccommodations').mockResolvedValueOnce({
        data: [
          {
            id: 'mock_1',
            title: 'Hudson Lane PG',
            type: 'pg' as any,
            locality: 'Hudson Lane',
            targetGender: 'boys' as any,
            pricing: { doubleOccupancyPrice: 11000 } as any,
            amenities: ['wifi' as any],
            averageRating: 4.5,
            isVerified: true,
          } as any,
        ],
        meta: { page: 1, limit: 5, total: 1, totalPages: 1 },
      });

      const result = await toolExecutor.execute('searchAccommodationListings', {
        maxPrice: 12000,
      });

      expect(result).toHaveProperty('count', 1);
      expect(result).toHaveProperty('listings');
    });

    it('should execute findNearbyServices tool call', async () => {
      vi.spyOn(localServicesService, 'searchServices').mockResolvedValueOnce({
        data: [
          {
            id: 'mock_svc_1',
            name: 'Homestyle Tiffin',
            category: 'tiffin_meals' as any,
            startingPrice: 2000,
            deliveryAvailable: true,
            contactNumber: '+919876543210',
          } as any,
        ],
        meta: { page: 1, limit: 5, total: 1, totalPages: 1 },
      });

      const result = await toolExecutor.execute('findNearbyServices', {
        category: 'tiffin_meals',
      });

      expect(result).toHaveProperty('count', 1);
      expect(result).toHaveProperty('services');
    });

    it('should execute getTransportGuidance tool call', async () => {
      vi.spyOn(transportService, 'getTransportGuidance').mockResolvedValueOnce([
        {
          id: 'route_1',
          originLocality: 'Hudson Lane',
          destinationCampus: 'North Campus',
          transitModes: ['metro' as any],
          routeDetails: { estimatedMinutes: 10 } as any,
        } as any,
      ]);

      const result = await toolExecutor.execute('getTransportGuidance', {
        collegeId: '507f1f77bcf86cd799439011',
      });

      expect(result).toHaveProperty('routeCount', 1);
      expect(result).toHaveProperty('routes');
    });
  });

  describe('AIBuddyService Multi-Step Orchestration', () => {
    it('should process user message and execute tool calls end-to-end', async () => {
      vi.spyOn(accommodationService, 'searchAccommodations').mockResolvedValueOnce({
        data: [],
        meta: { page: 1, limit: 5, total: 0, totalPages: 0 },
      });

      const result = await service.processChat('user_1', {
        message: 'Find me a student PG under ₹12,000 near campus',
      });

      expect(result).toHaveProperty('conversationId');
      expect(result.message).toBeDefined();
      expect(result.message.content).toBeDefined();
      expect(Array.isArray(result.suggestions)).toBe(true);
    });
  });
});

