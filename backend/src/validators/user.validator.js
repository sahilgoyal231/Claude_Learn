/**
 * User Validators
 *
 * Validation rules for user-related endpoints.
 */

import { body, param, query, validationResult } from 'express-validator';
import AppError from '../utils/AppError.js';

/**
 * Check validation results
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
 * Get user by ID validation
 */
export const getUserIdValidator = [
  param('id')
    .notEmpty().withMessage('User ID is required')
    .isMongoId().withMessage('Invalid user ID format'),

  validate
];

/**
 * Update profile validation
 *
 * Rules:
 * - name: optional, 2-50 chars
 * - bio: optional, max 500 chars
 * - avatar: optional, URL format
 */
export const updateProfileValidator = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 }).withMessage('Name must be 2-50 characters'),

  body('bio')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Bio cannot exceed 500 characters'),

  body('avatar')
    .optional()
    .trim()
    .isURL().withMessage('Avatar must be a valid URL'),

  validate
];

/**
 * Update password validation
 */
export const updatePasswordValidator = [
  body('currentPassword')
    .notEmpty().withMessage('Current password is required'),

  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),

  body('confirmPassword')
    .notEmpty().withMessage('Please confirm your password')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),

  validate
];

/**
 * Get all users query validation
 */
export const getUsersQueryValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100')
    .toInt(),

  query('sort')
    .optional()
    .trim(),

  validate
];

/**
 * Search users validation
 */
export const searchUsersValidator = [
  query('q')
    .notEmpty().withMessage('Search query is required')
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('Search query must be 1-50 characters'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 20 }).withMessage('Limit must be 1-20')
    .toInt(),

  validate
];

/**
 * Delete user validation
 */
export const deleteUserValidator = [
  param('id')
    .notEmpty().withMessage('User ID is required')
    .isMongoId().withMessage('Invalid user ID format'),

  validate
];

export default {
  getUserIdValidator,
  updateProfileValidator,
  updatePasswordValidator,
  getUsersQueryValidator,
  searchUsersValidator,
  deleteUserValidator,
  validate
};
