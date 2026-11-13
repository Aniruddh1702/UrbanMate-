import { describe, it, expect } from 'vitest';
import { User } from '../../src/models/User.js';

describe('User Model Password Hashing with Argon2', () => {
  it('should hash passwords using Argon2id and verify correctly', async () => {
    const rawPassword = 'SecureStudentPassword123';
    const hash = await User.hashPassword(rawPassword);

    expect(hash).toBeDefined();
    expect(hash).toContain('$argon2id$');

    // Create a mock user document instance to test comparePassword
    const user = new User({
      email: 'student@example.com',
      passwordHash: hash,
      fullName: 'Rahul Sharma',
    });

    const isMatch = await user.comparePassword(rawPassword);
    expect(isMatch).toBe(true);

    const isWrongMatch = await user.comparePassword('WrongPassword123');
    expect(isWrongMatch).toBe(false);
  });
});

