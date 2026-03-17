/**
 * User Routes
 *
 * Defines all user-related endpoints.
 *
 * Routes:
 * GET    /api/users/:id              - Get user by ID
 * GET    /api/users                  - Get all users (paginated)
 * GET    /api/users/me               - Get current user profile
 * PATCH  /api/users/me               - Update profile
 * PATCH  /api/users/me/password      - Update password
 * DELETE /api/users/me               - Delete account
 * GET    /api/users/search           - Search users
 * GET    /api/users/me/stats         - Get user stats
 *
 * Admin routes:
 * GET    /api/users/admin/:id        - Admin get user
 * DELETE /api/users/admin/:id        - Admin delete user
 */

import express from 'express';
import * as userController from '../controllers/user.controller.js';
import { protect, admin } from '../middlewares/auth.js';
import {
  getUserIdValidator,
  updateProfileValidator,
  updatePasswordValidator,
  getUsersQueryValidator,
  searchUsersValidator,
  deleteUserValidator
} from '../validators/user.validator.js';
import { apiLimiter, strictLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// Public route - get user by ID
router.get('/:id', getUserIdValidator, userController.getUser);

// Protected routes
router.get('/me', protect, userController.getProfile);
router.patch('/me', protect, updateProfileValidator, userController.updateProfile);
router.patch('/me/password', protect, updatePasswordValidator, userController.updatePassword);
router.delete('/me', protect, strictLimiter, userController.deleteAccount);
router.get('/search', searchUsersValidator, userController.searchUsers);
router.get('/me/stats', protect, userController.getUserStats);

// Get all users (with pagination)
router.get('/', getUsersQueryValidator, userController.getAllUsers);

// Admin routes
router.get('/admin/:id', protect, admin, getUserIdValidator, userController.adminGetUser);
router.delete('/admin/:id', protect, admin, deleteUserValidator, userController.adminDeleteUser);

export default router;
