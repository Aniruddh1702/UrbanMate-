import { describe, it, expect } from 'vitest';
import {
  registerSchema,
  loginSchema,
  accommodationFilterQuerySchema,
  budgetSchema,
} from '@urbanmate/shared';

describe('Shared Zod Contract Schemas', () => {
  describe('Registration Schema', () => {
    it('should accept valid student registration data', () => {
      const valid = {
        email: 'priya.sharma@college.ac.in',
        password: 'ValidPassword123',
        fullName: 'Priya Sharma',
      };

      const result = registerSchema.safeParse(valid);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.email).toBe('priya.sharma@college.ac.in');
        expect(result.data.role).toBe('student'); // Default role applied
      }
    });

    it('should reject weak password missing numbers or uppercase', () => {
      const weak = {
        email: 'test@example.com',
        password: 'weakpassword',
        fullName: 'Test User',
      };

      const result = registerSchema.safeParse(weak);
      expect(result.success).toBe(false);
    });
  });

  describe('Budget Schema', () => {
    it('should reject maxRent less than minRent', () => {
      const invalidBudget = {
        minRent: 15000,
        maxRent: 10000,
      };

      const result = budgetSchema.safeParse(invalidBudget);
      expect(result.success).toBe(false);
    });

    it('should accept valid budget ranges', () => {
      const validBudget = {
        minRent: 8000,
        maxRent: 15000,
      };

      const result = budgetSchema.safeParse(validBudget);
      expect(result.success).toBe(true);
    });
  });

  describe('Accommodation Filter Query Schema', () => {
    it('should parse coordinate bounds and coerce numbers', () => {
      const query = {
        latitude: '28.6139',
        longitude: '77.2090',
        maxDistanceMeters: '5000',
        page: '2',
        limit: '10',
      };

      const result = accommodationFilterQuerySchema.safeParse(query);
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.latitude).toBe(28.6139);
        expect(result.data.longitude).toBe(77.209);
        expect(result.data.page).toBe(2);
        expect(result.data.limit).toBe(10);
      }
    });
  });
});

