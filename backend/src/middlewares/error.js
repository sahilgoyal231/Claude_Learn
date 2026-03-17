/**
 * Error Handler Middleware
 *
 * Centralized error handling for the application.
 * Catches all errors and formats them consistently.
 *
 * Key concepts:
 * - Operational errors: Expected errors (bad input, auth failures)
 * - Programming errors: Bugs in code (unhandled exceptions)
 * - Error stacking: Development shows stack, production shows message only
 */

import config from '../config/env.js';
import logger from '../utils/logger.js';
import AppError from '../utils/AppError.js';

/**
 * Global error handler
 *
 * Catches all errors and sends consistent response
 *
 * Usage: Add as last middleware in app.js
 */
export const errorHandler = (err, req, res, next) => {
  // Log error
  logger.error(`${req.method} ${req.url}: ${err.message}`, err.stack);

  // If error is an AppError, use its properties
  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.status);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map(e => e.message).join(', ');
    return sendError(res, 400, message, 'fail');
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return sendError(res, 400, `Duplicate value for ${field}`, 'fail');
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    return sendError(res, 400, `Invalid ${err.path}: ${err.value}`, 'fail');
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return sendError(res, 401, 'Invalid token', 'fail');
  }

  if (err.name === 'TokenExpiredError') {
    return sendError(res, 401, 'Token expired', 'fail');
  }

  // Unknown error - don't leak details
  const message = config.nodeEnv === 'development' ? err.message : 'Internal server error';
  return sendError(res, 500, message, 'error', config.nodeEnv === 'development' ? err.stack : undefined);
};

/**
 * Send error response
 *
 * @param {Object} res - Express response
 * @param {number} statusCode - HTTP status code
 * @param {string} message - Error message
 * @param {string} status - fail or error
 * @param {string} stack - Stack trace (dev only)
 */
const sendError = (res, statusCode, message, status, stack = undefined) => {
  res.status(statusCode).json({
    success: false,
    message,
    error: status === 'fail' ? message : 'Internal server error',
    statusCode,
    stack
  });
};

/**
 * 404 Not Found handler
 *
 * For unknown routes
 */
export const notFoundHandler = (req, res, next) => {
  const err = new AppError(`Route ${req.originalUrl} not found`, 404);
  next(err);
};

/**
 * Async error wrapper for routes
 *
 * Alternative to asyncHandler utility
 */
export const catchAsync = (fn) => {
  return (req, res, next) => {
    fn(req, res, next).catch(next);
  };
};

export default {
  errorHandler,
  notFoundHandler,
  catchAsync
};
