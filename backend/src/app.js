/**
 * Express Application Setup
 *
 * Configures the Express app with all middleware and routes.
 * This file separates app configuration from server startup.
 *
 * Middleware order is important:
 * 1. Security middleware (CORS, Helmet)
 * 2. Request parsing middleware
 * 3. Rate limiting
 * 4. Routes
 * 5. Error handling (must be last)
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import config from './config/env.js';
import corsOptions from './config/cors.js';
import { errorHandler, notFoundHandler } from './middlewares/error.js';
import { apiLimiter } from './middlewares/rateLimiter.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import postRoutes from './routes/post.routes.js';
import logger from './utils/logger.js';

// Create Express app
const app = express();

// ============================================
// Security Middleware
// ============================================

// Helmet - Sets security HTTP headers
// Protects against common web vulnerabilities
app.use(helmet());

// CORS - Cross-Origin Resource Sharing
// Allows requests from specific origins
app.use(cors(corsOptions));

// ============================================
// Request Parsing Middleware
// ============================================

// Parse JSON request bodies
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded bodies (form submissions)
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Parse cookies
app.use(cookieParser());

// ============================================
// Logging Middleware
// ============================================

// Morgan - HTTP request logger
// In development: use 'dev' for colorful output
// In production: use 'combined' for standard format
if (config.nodeEnv === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', {
    stream: {
      write: (message) => logger.info(message.trim())
    }
  }));
}

// ============================================
// Compression Middleware
// ============================================

// Compress responses with gzip
// Reduces response size, improves performance
app.use(compression());

// ============================================
// Rate Limiting
// ============================================

// Apply rate limiter to all API routes
app.use('/api', apiLimiter);

// ============================================
// API Routes
// ============================================

// Mount route modules
// Routes are prefixed with /api
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/posts', postRoutes);

// ============================================
// Health Check Route
// ============================================

// Simple health endpoint for monitoring
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// API info route
app.get('/api', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Backend API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      users: '/api/users',
      posts: '/api/posts',
      health: '/health'
    }
  });
});

// ============================================
// Error Handling (Must be last)
// ============================================

// Handle 404 for unknown routes
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

export default app;
