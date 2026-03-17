/**
 * User Controller
 *
 * Handles HTTP requests for user operations.
 */

import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import * as userService from '../services/user.service.js';
import logger from '../utils/logger.js';

/**
 * Get user by ID
 * GET /api/users/:id
 */
export const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);

  ApiResponse.success(res, user, 200, 'User retrieved successfully');
});

/**
 * Get all users
 * GET /api/users
 *
 * Query params: page, limit, sort
 */
export const getAllUsers = asyncHandler(async (req, res) => {
  const { page, limit, sort } = req.query;

  const result = await userService.getAllUsers({ page, limit, sort });

  ApiResponse.paginated(res, result, 'Users retrieved successfully');
});

/**
 * Get current user profile
 * GET /api/users/me
 */
export const getProfile = asyncHandler(async (req, res) => {
  const user = req.user;

  ApiResponse.success(res, user, 200, 'Profile retrieved successfully');
});

/**
 * Update user profile
 * PATCH /api/users/me
 *
 * Request body: { name, bio, avatar }
 */
export const updateProfile = asyncHandler(async (req, res) => {
  const user = await userService.updateUser(req.user._id, req.body);

  logger.info(`Profile updated: ${user.email}`);

  ApiResponse.success(res, user, 200, 'Profile updated successfully');
});

/**
 * Update password
 * PATCH /api/users/me/password
 *
 * Request body: { currentPassword, newPassword, confirmPassword }
 */
export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  await userService.updatePassword(req.user._id, currentPassword, newPassword);

  logger.info(`Password updated: ${req.user.email}`);

  ApiResponse.success(res, null, 200, 'Password updated successfully');
});

/**
 * Delete user account
 * DELETE /api/users/me
 */
export const deleteAccount = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.user._id);

  logger.info(`Account deleted: ${req.user.email}`);

  ApiResponse.success(res, null, 200, 'Account deleted successfully');
});

/**
 * Search users
 * GET /api/users/search
 *
 * Query params: q (search query), limit
 */
export const searchUsers = asyncHandler(async (req, res) => {
  const { q, limit } = req.query;

  const users = await userService.searchUsers(q, limit);

  ApiResponse.success(res, users, 200, 'Users found');
});

/**
 * Get user stats
 * GET /api/users/me/stats
 */
export const getUserStats = asyncHandler(async (req, res) => {
  const stats = await userService.getUserStats(req.user._id);

  ApiResponse.success(res, stats, 200, 'Stats retrieved successfully');
});

/**
 * Admin: Get user by ID
 * GET /api/users/admin/:id
 */
export const adminGetUser = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);

  ApiResponse.success(res, user, 200, 'User retrieved successfully');
});

/**
 * Admin: Delete user
 * DELETE /api/users/admin/:id
 */
export const adminDeleteUser = asyncHandler(async (req, res) => {
  await userService.deleteUser(req.params.id);

  logger.info(`Admin deleted user: ${req.params.id}`);

  ApiResponse.success(res, null, 200, 'User deleted successfully');
});

export default {
  getUser,
  getAllUsers,
  getProfile,
  updateProfile,
  updatePassword,
  deleteAccount,
  searchUsers,
  getUserStats,
  adminGetUser,
  adminDeleteUser
};
