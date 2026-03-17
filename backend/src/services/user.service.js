/**
 * User Service
 *
 * Business logic for user operations.
 * Handles CRUD operations, profile management, and user queries.
 *
 * Key concepts:
 * - Service layer abstracts database operations
 * - Input validation happens in validators, business logic here
 * - Consistent error handling with AppError
 */

import User from '../models/User.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

/**
 * Get user by ID
 *
 * @param {string} userId - User ID
 * @returns {Object} User document
 */
export const getUserById = async (userId) => {
  const user = await User.findById(userId);

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
};

/**
 * Get user by email
 *
 * @param {string} email - User email
 * @returns {Object} User document
 */
export const getUserByEmail = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });

  return user;
};

/**
 * Get all users with pagination
 *
 * @param {Object} options - Query options
 * @param {number} options.page - Page number
 * @param {number} options.limit - Items per page
 * @param {string} options.sort - Sort field
 * @returns {Object} Paginated users
 */
export const getAllUsers = async (options = {}) => {
  const {
    page = 1,
    limit = 10,
    sort = '-createdAt'
  } = options;

  const query = { isActive: true };

  const users = await User.find(query)
    .sort(sort)
    .limit(limit)
    .skip((page - 1) * limit)
    .select('-password');

  const total = await User.countDocuments(query);

  return {
    docs: users,
    page,
    limit,
    totalDocs: total,
    totalPages: Math.ceil(total / limit),
    hasPrevPage: page > 1,
    hasNextPage: page < Math.ceil(total / limit)
  };
};

/**
 * Update user profile
 *
 * @param {string} userId - User ID
 * @param {Object} updateData - Fields to update
 * @returns {Object} Updated user
 */
export const updateUser = async (userId, updateData) => {
  const user = await getUserById(userId);

  // Fields that can be updated
  const allowedFields = ['name', 'avatar', 'bio'];
  Object.keys(updateData).forEach(key => {
    if (!allowedFields.includes(key)) {
      delete updateData[key];
    }
  });

  Object.assign(user, updateData);
  await user.save();

  logger.info(`User profile updated: ${user.email}`);

  return user;
};

/**
 * Update user password
 *
 * @param {string} userId - User ID
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @returns {Object} Updated user
 */
export const updatePassword = async (userId, currentPassword, newPassword) => {
  const user = await User.findById(userId).select('+password');

  if (!user) {
    throw new AppError('User not found', 404);
  }

  // Verify current password
  const isPasswordValid = await user.comparePassword(currentPassword);

  if (!isPasswordValid) {
    throw new AppError('Current password is incorrect', 401);
  }

  // Update password (triggers pre-save hook to hash)
  user.password = newPassword;
  await user.save();

  logger.info(`Password updated for: ${user.email}`);

  return user;
};

/**
 * Delete user account (soft delete)
 *
 * @param {string} userId - User ID
 * @returns {Promise<void>}
 */
export const deleteUser = async (userId) => {
  const user = await getUserById(userId);

  // Soft delete - set isActive to false
  user.isActive = false;
  // Optionally anonymize the data
  user.email = `deleted_${user._id}@deleted.com`;
  user.name = 'Deleted User';
  await user.save();

  logger.info(`User account deleted: ${user._id}`);
};

/**
 * Search users by name
 *
 * @param {string} query - Search query
 * @param {number} limit - Max results
 * @returns {Array} Matching users
 */
export const searchUsers = async (query, limit = 10) => {
  const users = await User.find({
    name: { $regex: query, $options: 'i' },
    isActive: true
  })
    .limit(limit)
    .select('-password');

  return users;
};

/**
 * Get user stats
 *
 * @param {string} userId - User ID
 * @returns {Object} User statistics
 */
export const getUserStats = async (userId) => {
  const user = await getUserById(userId);

  // In a real app, aggregate data from related collections
  return {
    userId: user._id,
    createdAt: user.createdAt,
    isVerified: user.isVerified,
    role: user.role
  };
};

export default {
  getUserById,
  getUserByEmail,
  getAllUsers,
  updateUser,
  updatePassword,
  deleteUser,
  searchUsers,
  getUserStats
};
