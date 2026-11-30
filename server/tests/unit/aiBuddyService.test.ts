import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AIBuddyService } from '../../src/services/ai/aiBuddyService.js';
import { MockAIAdapter } from '../../src/services/ai/mockAdapter.js';
import { GeminiAdapter } from '../../src/services/ai/geminiAdapter.js';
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

  describe('GeminiAdapter Intent Routing & Fallback Intelligence', () => {
    let geminiAdapter: GeminiAdapter;

    beforeEach(() => {
      geminiAdapter = new GeminiAdapter();
    });

    it('accurately parses "Find double sharing PGs under ₹11,000" and routes to searchAccommodationListings', async () => {
      const response = await geminiAdapter.generateResponse(
        'system prompt',
        [{ role: 'user', content: 'Find double sharing PGs under ₹11,000' }],
        []
      );

      expect(response.toolCalls).toBeDefined();
      expect(response.toolCalls?.length).toBe(1);
      expect(response.toolCalls?.[0].toolName).toBe('searchAccommodationListings');
      expect(response.toolCalls?.[0].arguments).toEqual({
        targetGender: 'co_ed',
        maxPrice: 11000,
      });
    });

    it('accurately parses "Show hygienic tiffin meal plans" and routes to findNearbyServices', async () => {
      const response = await geminiAdapter.generateResponse(
        'system prompt',
        [{ role: 'user', content: 'Show hygienic tiffin meal plans' }],
        []
      );

      expect(response.toolCalls).toBeDefined();
      expect(response.toolCalls?.length).toBe(1);
      expect(response.toolCalls?.[0].toolName).toBe('findNearbyServices');
      expect(response.toolCalls?.[0].arguments).toHaveProperty('category', 'tiffin_meals');
    });

    it('accurately routes "How to reach Majestic from Gate 1?" to getTransportGuidance', async () => {
      const response = await geminiAdapter.generateResponse(
        'system prompt',
        [{ role: 'user', content: 'How to reach Majestic from Gate 1?' }],
        []
      );

      expect(response.toolCalls).toBeDefined();
      expect(response.toolCalls?.length).toBe(1);
      expect(response.toolCalls?.[0].toolName).toBe('getTransportGuidance');
      expect(response.toolCalls?.[0].arguments).toEqual({
        destination: 'Majestic Railway Station',
      });
    });

    it('returns authoritative campus guidance for BMTC and Metro transit queries', async () => {
      const bmtcRes = await geminiAdapter.generateResponse(
        'system prompt',
        [{ role: 'user', content: 'Show BMTC student bus timetable' }],
        []
      );
      expect(bmtcRes.content).toContain('BMTC');
      expect(bmtcRes.content).toContain('Route 340');

      const metroRes = await geminiAdapter.generateResponse(
        'system prompt',
        [{ role: 'user', content: 'Which metro line connects Dairy Circle?' }],
        []
      );
      expect(metroRes.content).toContain('Pink Line');
      expect(metroRes.content).toContain('Dairy Circle');
    });

    it('end-to-end synthesizes verified listings when student asks "Find double sharing PGs under ₹11,000"', async () => {
      const liveService = new AIBuddyService(geminiAdapter, toolExecutor);
      const res = await liveService.processChat('user_test', {
        message: 'Find double sharing PGs under ₹11,000',
      });

      expect(res.message.toolCalls).toBeDefined();
      expect(res.message.toolCalls?.some((t) => t.toolName === 'searchAccommodationListings')).toBe(true);
      expect(res.message.content).toContain('verified student stays');
      expect(res.message.content).toContain('The Lumina Pavilion');
      expect(res.suggestions).toBeDefined();
    });
  });
});

