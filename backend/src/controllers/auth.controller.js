/**
 * Authentication Controller
 *
 * Handles HTTP requests for authentication operations.
 * Controllers are thin - they delegate business logic to services.
 *
 * Key concepts:
 * - Request/Response: Controller receives req, sends res
 * - Status codes: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized
 * - asyncHandler: Wraps async functions to catch errors
 */

import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import * as authService from '../services/auth.service.js';
import logger from '../utils/logger.js';

/**
 * Register new user
 * POST /api/auth/register
 *
 * Request body: { name, email, password }
 */
export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const result = await authService.register({ name, email, password });

  logger.info(`New user registered: ${email}`);

  ApiResponse.success(res, result, 201, 'Registration successful');
});

/**
 * Login user
 * POST /api/auth/login
 *
 * Request body: { email, password }
 */
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const result = await authService.login({ email, password });

  logger.info(`User logged in: ${email}`);

  ApiResponse.success(res, result, 200, 'Login successful');
});

/**
 * Refresh access token
 * POST /api/auth/refresh
 *
 * Request body: { refreshToken }
 */
export const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  const tokens = await authService.refreshAccessToken(refreshToken);

  ApiResponse.success(res, tokens, 200, 'Token refreshed successfully');
});

/**
 * Forgot password
 * POST /api/auth/forgot-password
 *
 * Request body: { email }
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  await authService.sendPasswordResetEmail(email);

  // Always return success to prevent email enumeration
  ApiResponse.success(
    res,
    { message: 'Password reset email sent if account exists' },
    200,
    'Request processed'
  );
});

/**
 * Reset password
 * POST /api/auth/reset-password
 *
 * Request body: { token, password }
 */
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;

  await authService.resetPassword(token, password);

  ApiResponse.success(res, null, 200, 'Password reset successful');
});

/**
 * Verify email
 * POST /api/auth/verify-email
 *
 * Request body: { token }
 */
export const verifyEmail = asyncHandler(async (req, res) => {
  const { token } = req.body;

  await authService.verifyEmail(token);

  ApiResponse.success(res, null, 200, 'Email verified successfully');
});

/**
 * Logout
 * POST /api/auth/logout
 *
 * Request body: { refreshToken }
 * Requires authentication
 */
export const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;

  await authService.logout(refreshToken);

  ApiResponse.success(res, null, 200, 'Logout successful');
});

/**
 * Logout from all devices
 * POST /api/auth/logout-all
 *
 * Requires authentication
 */
export const logoutAll = asyncHandler(async (req, res) => {
  await authService.logoutAll(req.user._id);

  ApiResponse.success(res, null, 200, 'Logged out from all devices');
});

/**
 * Get current user
 * GET /api/auth/me
 *
 * Requires authentication
 */
export const getCurrentUser = asyncHandler(async (req, res) => {
  const user = req.user;

  ApiResponse.success(res, user, 200, 'User retrieved successfully');
});

export default {
  register,
  login,
  refreshToken,
  forgotPassword,
  resetPassword,
  verifyEmail,
  logout,
  logoutAll,
  getCurrentUser
};
