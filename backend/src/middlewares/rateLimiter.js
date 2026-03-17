/**
 * Rate Limiter Middleware
 *
 * Prevents abuse by limiting number of requests per time window.
 * Uses express-rate-limit package.
 *
 * Key concepts:
 * - Window: Time period for counting requests
 * - Max: Maximum requests allowed in window
 * - Skip successful requests: Don't count successful auth requests
 * - Custom key generator: Use IP or user ID
 *
 * Use cases:
 * - Prevent brute force attacks
 * - Prevent API abuse
 * - Protect resources from DoS
 */

import rateLimit from 'express-rate-limit';
import config from '../config/env.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

/**
 * General API rate limiter
 *
 * Applies to all routes
 * 100 requests per 15 minutes
 */
export const apiLimiter = rateLimit({
  windowMs: config.rateLimit.windowMs, // 15 minutes
  max: config.rateLimit.maxRequests,   // 100 requests
  message: new AppError('Too many requests, please try again later', 429),
  standardHeaders: true, // Return rate limit info in headers
  legacyHeaders: false,  // Disable X-RateLimit-* headers
  handler: (req, res, next, options) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
    next(new AppError(options.message.message, options.statusCode));
  }
});

/**
 * Auth rate limiter (strict)
 *
 * Applies to login/register routes
 * 5 requests per minute (prevent brute force)
 */
export const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,              // 5 requests
  message: new AppError('Too many authentication attempts, please try again later', 429),
  skipSuccessfulRequests: false, // Count all requests
  keyGenerator: (req) => {
    // Use IP address
    return req.ip || req.connection.remoteAddress;
  },
  handler: (req, res, next, options) => {
    logger.warn(`Auth rate limit exceeded for IP: ${req.ip}`);
    next(new AppError(options.message.message, options.statusCode));
  }
});

/**
 * Password reset rate limiter
 *
 * Applies to password reset routes
 * 3 requests per hour (prevent spam)
 */
export const passwordResetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3,                   // 3 requests
  message: new AppError('Too many password reset requests', 429),
  keyGenerator: (req) => {
    // Use email if provided, otherwise IP
    return req.body?.email || req.ip;
  },
  handler: (req, res, next, options) => {
    logger.warn(`Password reset rate limit exceeded`);
    next(new AppError(options.message.message, options.statusCode));
  }
});

/**
 * Create route limiter
 *
 * Applies to specific routes
 * 10 requests per minute
 */
export const createLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10,             // 10 requests
  message: new AppError('Too many creation requests', 429),
  handler: (req, res, next, options) => {
    logger.warn(`Create rate limit exceeded`);
    next(new AppError(options.message.message, options.statusCode));
  }
});

/**
 * Strict limiter for sensitive operations
 *
 * 2 requests per minute
 */
export const strictLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 2,              // 2 requests
  message: new AppError('Too many requests', 429),
  handler: (req, res, next, options) => {
    logger.warn(`Strict rate limit exceeded`);
    next(new AppError(options.message.message, options.statusCode));
  }
});

export default {
  apiLimiter,
  authLimiter,
  passwordResetLimiter,
  createLimiter,
  strictLimiter
};
