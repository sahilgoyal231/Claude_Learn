/**
 * Post Validators
 *
 * Validation rules for post-related endpoints.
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
 * Get post by ID validation
 */
export const getPostIdValidator = [
  param('id')
    .notEmpty().withMessage('Post ID is required')
    .isMongoId().withMessage('Invalid post ID format'),

  validate
];

/**
 * Create post validation
 *
 * Rules:
 * - title: required, 3-200 chars
 * - content: required, min 10 chars
 * - excerpt: optional, max 500 chars
 * - tags: optional, array of strings
 * - category: optional
 * - featuredImage: optional, URL format
 */
export const createPostValidator = [
  body('title')
    .trim()
    .notEmpty().withMessage('Title is required')
    .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),

  body('content')
    .notEmpty().withMessage('Content is required')
    .isLength({ min: 10 }).withMessage('Content must be at least 10 characters'),

  body('excerpt')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Excerpt cannot exceed 500 characters'),

  body('tags')
    .optional()
    .isArray(),

  body('tags.*')
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('Each tag must be 1-50 characters'),

  body('category')
    .optional()
    .trim(),

  body('status')
    .optional()
    .isIn(['draft', 'published', 'archived']).withMessage('Invalid status'),

  body('featuredImage')
    .optional()
    .trim()
    .isURL().withMessage('Featured image must be a valid URL'),

  validate
];

/**
 * Update post validation
 */
export const updatePostValidator = [
  param('id')
    .notEmpty().withMessage('Post ID is required')
    .isMongoId().withMessage('Invalid post ID format'),

  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 200 }).withMessage('Title must be 3-200 characters'),

  body('content')
    .optional()
    .isLength({ min: 10 }).withMessage('Content must be at least 10 characters'),

  body('excerpt')
    .optional()
    .trim()
    .isLength({ max: 500 }).withMessage('Excerpt cannot exceed 500 characters'),

  body('tags')
    .optional()
    .isArray(),

  body('tags.*')
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('Each tag must be 1-50 characters'),

  body('category')
    .optional()
    .trim(),

  body('status')
    .optional()
    .isIn(['draft', 'published', 'archived']).withMessage('Invalid status'),

  body('featuredImage')
    .optional()
    .trim()
    .isURL().withMessage('Featured image must be a valid URL'),

  validate
];

/**
 * Delete post validation
 */
export const deletePostValidator = [
  param('id')
    .notEmpty().withMessage('Post ID is required')
    .isMongoId().withMessage('Invalid post ID format'),

  validate
];

/**
 * Get all posts query validation
 */
export const getPostsQueryValidator = [
  query('page')
    .optional()
    .isInt({ min: 1 }).withMessage('Page must be a positive integer')
    .toInt(),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Limit must be 1-100')
    .toInt(),

  query('status')
    .optional()
    .isIn(['draft', 'published', 'archived']).withMessage('Invalid status'),

  query('author')
    .optional()
    .isMongoId().withMessage('Invalid author ID'),

  query('tag')
    .optional()
    .trim(),

  query('search')
    .optional()
    .trim(),

  query('sort')
    .optional()
    .trim(),

  validate
];

/**
 * Like post validation
 */
export const likePostValidator = [
  param('id')
    .notEmpty().withMessage('Post ID is required')
    .isMongoId().withMessage('Invalid post ID format'),

  validate
];

/**
 * Publish post validation
 */
export const publishPostValidator = [
  param('id')
    .notEmpty().withMessage('Post ID is required')
    .isMongoId().withMessage('Invalid post ID format'),

  validate
];

export default {
  getPostIdValidator,
  createPostValidator,
  updatePostValidator,
  deletePostValidator,
  getPostsQueryValidator,
  likePostValidator,
  publishPostValidator,
  validate
};
