/**
 * Validation Middleware
 *
 * Provides reusable validation logic for request data.
 * Works with express-validator for comprehensive validation.
 *
 * Key concepts:
 * - Request validation: Check incoming data
 * - Response validation: Ensure outgoing data is correct
 * - Sanitization: Clean/transform data
 */

import { validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

/**
 * Validate request data
 *
 * Checks validation results from express-validator
 * and throws error if validation fails
 *
 * Usage: After express-validator middleware
 */
export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Get first error message
    const message = errors.array()[0].msg;
    return next(new AppError(message, 400));
  }

  next();
};

/**
 * Sanitize string input
 *
 * Removes XSS characters and trims whitespace
 *
 * @param {string} str - String to sanitize
 * @returns {string} Sanitized string
 */
export const sanitizeString = (str) => {
  if (typeof str !== 'string') {
    return str;
  }

  return str
    .trim()
    .replace(/[<>]/g, '') // Remove < and >
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, ''); // Remove event handlers
};

/**
 * Sanitize object
 *
 * Recursively sanitizes all string values in object
 *
 * @param {Object} obj - Object to sanitize
 * @returns {Object} Sanitized object
 */
export const sanitizeObject = (obj) => {
  const sanitized = {};

  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === 'string') {
      sanitized[key] = sanitizeString(obj[key]);
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      sanitized[key] = sanitizeObject(obj[key]);
    } else {
      sanitized[key] = obj[key];
    }
  }

  return sanitized;
};

/**
 * Validate MongoDB ObjectId
 *
 * @param {string} id - ID to validate
 * @returns {boolean}
 */
export const isValidObjectId = (id) => {
  const checkForRegExp = /^[0-9a-fA-F]{24}$/;
  return checkForRegExp.test(id);
};

/**
 * Validate email format
 *
 * @param {string} email - Email to validate
 * @returns {boolean}
 */
export const isValidEmail = (email) => {
  const emailRegExp = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
  return emailRegExp.test(email);
};

/**
 * Validate URL format
 *
 * @param {string} url - URL to validate
 * @returns {boolean}
 */
export const isValidUrl = (url) => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Validate pagination parameters
 *
 * @param {Object} query - Query parameters
 * @returns {Object} Validated pagination params
 */
export const validatePagination = (query) => {
  const page = parseInt(query.page, 10) || 1;
  const limit = parseInt(query.limit, 10) || 10;

  // Ensure positive integers
  const validPage = Math.max(1, page);
  const validLimit = Math.min(100, Math.max(1, limit));

  return {
    page: validPage,
    limit: validLimit,
    skip: (validPage - 1) * validLimit
  };
};

export default {
  validateRequest,
  sanitizeString,
  sanitizeObject,
  isValidObjectId,
  isValidEmail,
  isValidUrl,
  validatePagination
};
