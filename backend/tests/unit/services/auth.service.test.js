/**
 * Unit Tests for Auth Service
 *
 * Tests authentication business logic
 */

import * as authService from '../../../src/services/auth.service.js';
import User from '../../../src/models/User.js';
import Token from '../../../src/models/Token.js';
import AppError from '../../../src/utils/AppError.js';

// Mock dependencies
jest.mock('../../../src/models/User.js');
jest.mock('../../../src/models/Token.js');
jest.mock('../../../src/utils/logger.js');

describe('Auth Service', () => {
  describe('register', () => {
    it('should register a new user successfully', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      };

      // Mock user exists check
      User.findOne.mockResolvedValue(null);

      // Mock user creation
      const mockUser = {
        _id: 'user123',
        name: userData.name,
        email: userData.email,
        toJSON: () => ({ _id: 'user123', name: userData.name, email: userData.email })
      };
      User.create.mockResolvedValue(mockUser);

      // Mock token creation
      Token.create.mockResolvedValue({ token: 'refresh123' });

      const result = await authService.register(userData);

      expect(result.user.name).toBe(userData.name);
      expect(result.tokens.accessToken).toBeDefined();
      expect(result.tokens.refreshToken).toBeDefined();
      expect(User.findOne).toHaveBeenCalledWith({ email: userData.email.toLowerCase() });
    });

    it('should throw error if email already exists', async () => {
      const userData = {
        name: 'Test User',
        email: 'test@example.com',
        password: 'password123'
      };

      User.findOne.mockResolvedValue({ email: userData.email });

      await expect(authService.register(userData))
        .rejects.toThrow(AppError);
    });
  });

  describe('login', () => {
    it('should login user with valid credentials', async () => {
      const credentials = {
        email: 'test@example.com',
        password: 'password123'
      };

      const mockUser = {
        _id: 'user123',
        email: credentials.email,
        isActive: true,
        comparePassword: jest.fn().resolved(true),
        toJSON: () => ({ _id: 'user123', email: credentials.email })
      };

      User.findOne.mockResolvedValue(mockUser);
      Token.create.mockResolvedValue({ token: 'refresh123' });

      const result = await authService.login(credentials);

      expect(result.user.email).toBe(credentials.email);
      expect(result.tokens.accessToken).toBeDefined();
    });

    it('should throw error for invalid credentials', async () => {
      const credentials = {
        email: 'test@example.com',
        password: 'wrongpassword'
      };

      const mockUser = {
        comparePassword: jest.fn().resolved(false)
      };

      User.findOne.mockResolvedValue(mockUser);

      await expect(authService.login(credentials))
        .rejects.toThrow(AppError);
    });
  });
});
