/**
 * Unit Tests for AppError
 *
 * Tests the custom error class
 */

import AppError from '../../../src/utils/AppError.js';

describe('AppError', () => {
  it('should create an error with message and statusCode', () => {
    const error = new AppError('Test error', 400);

    expect(error.message).toBe('Test error');
    expect(error.statusCode).toBe(400);
    expect(error.status).toBe('fail');
    expect(error.isOperational).toBe(true);
  });

  it('should have correct status for 5xx errors', () => {
    const error = new AppError('Server error', 500);

    expect(error.status).toBe('error');
  });

  it('should capture stack trace', () => {
    const error = new AppError('Test error', 400);

    expect(error.stack).toBeDefined();
  });

  it('should extend Error class', () => {
    const error = new AppError('Test error', 400);

    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AppError);
  });
});
