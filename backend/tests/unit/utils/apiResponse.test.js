/**
 * Unit Tests for ApiResponse
 *
 * Tests the API response utility
 */

import ApiResponse from '../../../src/utils/apiResponse.js';

describe('ApiResponse', () => {
  let mockRes;

  beforeEach(() => {
    mockRes = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn()
    };
  });

  describe('success', () => {
    it('should send success response with default status 200', () => {
      const data = { id: 1, name: 'Test' };

      ApiResponse.success(mockRes, data);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Success',
        data
      });
    });

    it('should send success response with custom status and message', () => {
      const data = { id: 1 };

      ApiResponse.success(mockRes, data, 201, 'Created');

      expect(mockRes.status).toHaveBeenCalledWith(201);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Created',
        data
      });
    });
  });

  describe('error', () => {
    it('should send error response with default status 500', () => {
      ApiResponse.error(mockRes, 'Something went wrong');

      expect(mockRes.status).toHaveBeenCalledWith(500);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Something went wrong',
        error: 'Something went wrong'
      });
    });

    it('should send error response with custom status', () => {
      ApiResponse.error(mockRes, 'Bad request', 'Invalid input', 400);

      expect(mockRes.status).toHaveBeenCalledWith(400);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: false,
        message: 'Bad request',
        error: 'Invalid input'
      });
    });
  });

  describe('paginated', () => {
    it('should send paginated response', () => {
      const paginationResult = {
        docs: [{ id: 1 }, { id: 2 }],
        page: 1,
        limit: 10,
        totalDocs: 20,
        totalPages: 2,
        hasPrevPage: false,
        hasNextPage: true
      };

      ApiResponse.paginated(mockRes, paginationResult);

      expect(mockRes.status).toHaveBeenCalledWith(200);
      expect(mockRes.json).toHaveBeenCalledWith({
        success: true,
        message: 'Success',
        data: paginationResult.docs,
        pagination: {
          page: 1,
          limit: 10,
          totalDocs: 20,
          totalPages: 2,
          hasPrevPage: false,
          hasNextPage: true
        }
      });
    });
  });
});
