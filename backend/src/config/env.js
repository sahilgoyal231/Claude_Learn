/**
 * Environment Configuration
 *
 * This module loads and validates environment variables from .env file.
 * It provides a centralized configuration for the entire application.
 *
 * Usage: import config from './config/env.js'
 */

import dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

const config = {
  // Server configuration
  port: process.env.PORT || 3000,
  nodeEnv: process.env.NODE_ENV || 'development',

  // Database configuration
  mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/backend_api',

  // JWT configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'default_secret_change_in_production',
    accessExpiry: process.env.JWT_ACCESS_EXPIRY || '15m',
    refreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d'
  },

  // Rate limiting configuration
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 15 * 60 * 1000, // 15 minutes
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS, 10) || 100
  },

  // CORS configuration
  cors: {
    allowedOrigins: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000']
  },

  // Session configuration
  sessionSecret: process.env.SESSION_SECRET || 'default_session_secret_change_in_production'
};

// Validate required environment variables in production
if (config.nodeEnv === 'production') {
  const requiredVars = ['JWT_SECRET', 'MONGODB_URI'];
  const missingVars = requiredVars.filter(varName => !process.env[varName]);

  if (missingVars.length > 0) {
    throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
  }

  // Warn about default secrets
  if (config.jwt.secret === 'default_secret_change_in_production') {
    throw new Error('JWT_SECRET must be set in production');
  }
}

export default config;
