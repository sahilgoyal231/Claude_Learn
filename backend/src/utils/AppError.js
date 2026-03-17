/**
 * Custom Error Class - AppError
 *
 * This extends the native Error class to create application-specific errors.
 * It provides consistent error handling across the application.
 *
 * Properties:
 * - message: Human-readable error message
 * - statusCode: HTTP status code (400, 401, 403, 404, 500, etc.)
 * - isOperational: true for expected errors, false for programming bugs
 * - stack: Error stack trace
 *
 * Usage:
 *   throw new AppError('User not found', 404);
 */

class AppError extends Error {
  constructor(message, statusCode) {
    super(message);

    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
