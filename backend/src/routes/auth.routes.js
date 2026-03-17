/**
 * Authentication Routes
 *
 * Defines all authentication-related endpoints.
 *
 * Routes:
 * POST   /api/auth/register     - Register new user
 * POST   /api/auth/login        - Login user
 * POST   /api/auth/refresh      - Refresh access token
 * POST   /api/auth/forgot-password - Request password reset
 * POST   /api/auth/reset-password  - Reset password
 * POST   /api/auth/verify-email    - Verify email
 * POST   /api/auth/logout       - Logout
 * POST   /api/auth/logout-all   - Logout all devices
 * GET    /api/auth/me           - Get current user
 */

import express from 'express';
import * as authController from '../controllers/auth.controller.js';
import { protect } from '../middlewares/auth.js';
import {
  registerValidator,
  loginValidator,
  refreshTokenValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
  verifyEmailValidator
} from '../validators/auth.validator.js';
import { authLimiter, passwordResetLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// Public routes
router.post('/register', authLimiter, registerValidator, authController.register);
router.post('/login', authLimiter, loginValidator, authController.login);
router.post('/refresh', refreshTokenValidator, authController.refreshToken);
router.post('/forgot-password', passwordResetLimiter, forgotPasswordValidator, authController.forgotPassword);
router.post('/reset-password', resetPasswordValidator, authController.resetPassword);
router.post('/verify-email', verifyEmailValidator, authController.verifyEmail);

// Protected routes (require authentication)
router.post('/logout', protect, authController.logout);
router.post('/logout-all', protect, authController.logoutAll);
router.get('/me', protect, authController.getCurrentUser);

export default router;
