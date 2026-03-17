/**
 * Authentication Validators
 *
 * Uses express-validator to validate and sanitize request data.
 *
 * Key concepts:
 * - Validation rules: Define what data is valid
 * - Sanitization: Clean/transform input data
 * - Validation middleware: Run before controller
 *
 * express-validator rules:
 * - body(): Validate request body fields
 * - check(): Check field existence
 * - isEmail(): Validate email format
 * - isLength(): Check string length
 * - trim(): Remove whitespace
 * - lowercase(): Convert to lowercase
 */

import { body, validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

/**
 * Check validation results
 * Middleware that throws error if validation fails
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const message = errors.array()[0].msg;
    return next(new AppError(message, 400));
  }

  next();
};

/**
 * Register validation rules
 *
 * Rules:
 * - name: required, 2-50 chars, trimmed
 * - email: required, valid email, lowercase
 * - password: required, min 6 chars
 */
export const registerValidator = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name is required')
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

  validate
];

/**
 * Login validation rules
 *
 * Rules:
 * - email: required, valid email
 * - password: required
 */
export const loginValidator = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Password is required'),

  validate
];

/**
 * Refresh token validation
 */
export const refreshTokenValidator = [
  body('refreshToken')
    .notEmpty().withMessage('Refresh token is required'),

  validate
];

/**
 * Password reset request validation
 */
export const forgotPasswordValidator = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email is required')
    .isEmail().withMessage('Invalid email format')
    .normalizeEmail(),

  validate
];

/**
 * Password reset validation
 */
export const resetPasswordValidator = [
  body('token')
    .notEmpty().withMessage('Reset token is required'),

  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),

  validate
];

/**
 * Email verification validation
 */
export const verifyEmailValidator = [
  body('token')
    .notEmpty().withMessage('Verification token is required'),

  validate
];

export default {
  registerValidator,
  loginValidator,
  refreshTokenValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  verifyEmailValidator,
  validate
};
