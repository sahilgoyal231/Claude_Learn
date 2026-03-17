/**
 * Server Entry Point
 *
 * Starts the Express server and connects to the database.
 * This is the main file to run when starting the application.
 *
 * Key concepts:
 * - App vs Server: app.js configures Express, server.js starts it
 * - Graceful shutdown: Clean up resources on termination
 * - Error handling: Exit on uncaught errors
 */

import app from './app.js';
import { connectDB } from './config/database.js';
import config from './config/env.js';
import logger from './utils/logger.js';

// ============================================
// Start Server
// ============================================

const PORT = config.port;

// Create HTTP server
const server = app.listen(PORT, async () => {
  // Connect to database
  await connectDB();

  logger.info(`Server running in ${config.nodeEnv} mode on port ${PORT}`);
  logger.info(`Health check: http://localhost:${PORT}/health`);
  logger.info(`API info: http://localhost:${PORT}/api`);
});

// ============================================
// Graceful Shutdown
// ============================================

// Handle SIGTERM (from process managers like PM2)
process.on('SIGTERM', () => {
  logger.info('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

// Handle SIGINT (Ctrl+C)
process.on('SIGINT', () => {
  logger.info('SIGINT signal received: closing HTTP server');
  server.close(() => {
    logger.info('HTTP server closed');
    process.exit(0);
  });
});

// ============================================
// Unhandled Error Handlers
// ============================================

// Unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // Close server and exit
  server.close(() => process.exit(1));
});

// Uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  // Exit immediately
  process.exit(1);
});

// ============================================
// Export for testing
// ============================================

export default server;
