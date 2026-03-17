/**
 * Authentication Service
 *
 * Contains business logic for authentication operations.
 * Services are called by controllers and handle:
 * - Business rules and validation
 * - Database operations through models
 * - Token generation and validation
 * - Password hashing
 *
 * Key concepts:
 * - Separation of concerns: Controllers handle HTTP, Services handle logic
 * - JWT: JSON Web Tokens for stateless authentication
 * - Refresh tokens: Long-lived tokens for getting new access tokens
 */

import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import config from '../config/env.js';
import User from '../models/User.js';
import Token from '../models/Token.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

/**
 * Generate JWT tokens
 *
 * @param {ObjectId} userId - User ID
 * @returns {Object} Access and refresh tokens
 */
const generateTokens = (userId) => {
  const payload = {
    sub: userId,
    iat: Math.floor(Date.now() / 1000)
  };

  // Access token - short lived (15 minutes)
  const accessToken = jwt.sign(
    payload,
    config.jwt.secret,
    { expiresIn: config.jwt.accessExpiry }
  );

  // Refresh token - long lived (7 days)
  const refreshToken = jwt.sign(
    { ...payload, type: 'refresh' },
    config.jwt.secret,
    { expiresIn: config.jwt.refreshExpiry }
  );

  return { accessToken, refreshToken };
};

/**
 * Register a new user
 *
 * @param {Object} userData - User registration data
 * @returns {Object} User and tokens
 */
export const register = async (userData) => {
  const { name, email, password } = userData;

  // Check if user exists
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new AppError('Email already registered', 400);
  }

  // Create user
  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password
  });

  // Generate tokens
  const tokens = generateTokens(user._id);

  // Hash and store refresh token
  await Token.create({
    userId: user._id,
    type: 'refresh',
    token: Token.hashToken(tokens.refreshToken),
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
  });

  logger.info(`New user registered: ${user.email}`);

  return {
    user,
    tokens
  };
};

/**
 * Login user
 *
 * @param {Object} credentials - Email and password
 * @returns {Object} User and tokens
 */
export const login = async (credentials) => {
  const { email, password } = credentials;

  // Find user with password
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  // Check if password matches
  const isPasswordValid = await user.comparePassword(password);

  if (!isPasswordValid) {
    logger.warn(`Failed login attempt for: ${email}`);
    throw new AppError('Invalid email or password', 401);
  }

  // Check if user is active
  if (!user.isActive) {
    throw new AppError('Account is deactivated', 403);
  }

  // Generate tokens
  const tokens = generateTokens(user._id);

  // Store refresh token
  await Token.create({
    userId: user._id,
    type: 'refresh',
    token: Token.hashToken(tokens.refreshToken),
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  });

  logger.info(`User logged in: ${user.email}`);

  return {
    user,
    tokens
  };
};

/**
 * Refresh access token
 *
 * @param {string} refreshToken - Refresh token
 * @returns {Object} New tokens
 */
export const refreshAccessToken = async (refreshToken) => {
  // Find token in database
  const tokenDoc = await Token.findOne({
    token: Token.hashToken(refreshToken),
    type: 'refresh',
    isRevoked: false,
    expires: { $gt: new Date() }
  }).populate('userId');

  if (!tokenDoc) {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  // Verify JWT
  const decoded = jwt.verify(refreshToken, config.jwt.secret);

  if (decoded.type !== 'refresh') {
    throw new AppError('Invalid token type', 401);
  }

  // Check if user still exists and is active
  const user = await User.findById(tokenDoc.userId.userId || tokenDoc.userId);

  if (!user || !user.isActive) {
    await Token.deleteMany({ userId: user?._id });
    throw new AppError('User not found or inactive', 401);
  }

  // Revoke old refresh token (token rotation)
  tokenDoc.isRevoked = true;
  await tokenDoc.save();

  // Generate new tokens
  const tokens = generateTokens(user._id);

  // Store new refresh token
  await Token.create({
    userId: user._id,
    type: 'refresh',
    token: Token.hashToken(tokens.refreshToken),
    expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  });

  logger.info(`Token refreshed for: ${user.email}`);

  return tokens;
};

/**
 * Send password reset eomment
 *
 * @param {string} email - User email
 * @returns {Promise<void>}
 */
export const sendPasswordResetEmail = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    // Don't reveal if user exists
    logger.warn(`Password reset requested for non-existent email: ${email}`);
    return;
  }

  // Generate reset token
  const resetToken = user.generatePasswordResetToken();
  await user.save({ validateBeforeSave: false });

  // In a real app, send email here
  // For now, just log the token (remove in production)
  logger.info(`Password reset token for ${email}: ${resetToken}`);

  // TODO: Integrate with email service (SendGrid, Mailgun, etc.)
  // await sendEmail({
  //   to: user.email,
  //   subject: 'Password Reset Request',
  //   text: `Reset your password using this token: ${resetToken}`
  // });
};

/**
 * Reset password with token
 *
 * @param {string} token - Reset token
 * @param {string} newPassword - New password
 * @returns {Object} Updated user
 */
export const resetPassword = async (token, newPassword) => {
  // Hash the token to compare with stored hash
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  // Find user with valid reset token
  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() }
  });

  if (!user) {
    throw new AppError('Invalid or expired reset token', 400);
  }

  // Update password
  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  // Revoke all refresh tokens
  await Token.revokeAllUserTokens(user._id);

  logger.info(`Password reset for: ${user.email}`);

  return user;
};

/**
 * Logout user
 *
 * @param {string} refreshToken - Refresh token
 * @returns {Promise<void>}
 */
export const logout = async (refreshToken) => {
  await Token.updateOne(
    { token: Token.hashToken(refreshToken) },
    { isRevoked: true }
  );

  logger.info('User logged out');
};

/**
 * Logout from all devices
 *
 * @param {ObjectId} userId - User ID
 * @returns {Promise<void>}
 */
export const logoutAll = async (userId) => {
  await Token.revokeAllUserTokens(userId);
  logger.info('User logged out from all devices');
};

/**
 * Verify email
 *
 * @param {string} token - Verification token
 * @returns {Object} Verified user
 */
export const verifyEmail = async (token) => {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    verificationToken: hashedToken,
    verificationTokenExpires: { $gt: new Date() }
  });

  if (!user) {
    throw new AppError('Invalid or expired verification token', 400);
  }

  user.isVerified = true;
  user.verificationToken = undefined;
  user.verificationTokenExpires = undefined;
  await user.save();

  logger.info(`Email verified for: ${user.email}`);

  return user;
};

export default {
  register,
  login,
  refreshAccessToken,
  sendPasswordResetEmail,
  resetPassword,
  logout,
  logoutAll,
  verifyEmail
};
