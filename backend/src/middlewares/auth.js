/**
 * Authentication Middleware
 *
 * Verifies JWT tokens and attaches user to request.
 *
 * Key concepts:
 * - Bearer token: Sent in Authorization header
 * - JWT verification: Validates token signature and expiry
 * - User attachment: Adds user info to req.user for downstream handlers
 *
 * Flow:
 * 1. Extract token from Authorization header
 * 2. Verify token signature and expiry
 * 3. Fetch user from database
 * 4. Attach user to request object
 */

import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import AppError from '../utils/AppError.js';
import User from '../models/User.js';
import logger from '../utils/logger.js';

/**
 * Protect route middleware
 *
 * Verifies access token and attaches user to request
 *
 * Usage: router.get('/profile', protect, controller)
 */
export const protect = async (req, res, next) => {
  try {
    // 1. Get token from header
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new AppError('Authorization header missing or invalid', 401);
    }

    const token = authHeader.split(' ')[1];

    // 2. Verify token
    const decoded = jwt.verify(token, config.jwt.secret);

    // 3. Get user from database
    const user = await User.findById(decoded.sub);

    if (!user) {
      throw new AppError('User not found', 401);
    }

    if (!user.isActive) {
      throw new AppError('Account is deactivated', 403);
    }

    // 4. Attach user to request (exclude password)
    req.user = user;

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      logger.warn('Invalid JWT token');
      return next(new AppError('Invalid token', 401));
    }

    if (error.name === 'TokenExpiredError') {
      logger.warn('Expired JWT token');
      return next(new AppError('Token expired', 401));
    }

    next(error);
  }
};

/**
 * Admin authorization middleware
 *
 * Checks if user has admin role
 * Must be used after protect middleware
 *
 * Usage: router.delete('/users/:id', protect, admin, controller)
 */
export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }

  logger.warn(`Unauthorized admin access attempt by: ${req.user?.email}`);
  throw new AppError('Admin access required', 403);
};

/**
 * Optional authentication
 *
 * Attaches user if token is present, but doesn't require it
 * Useful for endpoints that work differently for auth/unauth users
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, config.jwt.secret);
      const user = await User.findById(decoded.sub);

      if (user && user.isActive) {
        req.user = user;
      }
    }
  } catch (error) {
    // Silently fail - auth is optional
  }

  next();
};

/**
 * Check if user owns a resource
 *
 * @param {string} model - Mongoose model name
 * @param {string} param - URL param containing resource ID
 */
export const isOwner = (model, param = 'id') => {
  return async (req, res, next) => {
    try {
      const resourceId = req.params[param];
      const Model = mongoose.model(model);
      const resource = await Model.findById(resourceId);

      if (!resource) {
        throw new AppError('Resource not found', 404);
      }

      // Compare resource owner with authenticated user
      if (resource.userId.toString() !== req.user._id.toString()) {
        throw new AppError('Not authorized to access this resource', 403);
      }

      next();
    } catch (error) {
      next(error);
    }
  };
};

import mongoose from 'mongoose';

export default {
  protect,
  admin,
  optionalAuth,
  isOwner
};
