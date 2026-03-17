/**
 * Database Configuration
 *
 * This module handles MongoDB connection using Mongoose.
 * It provides connection, disconnection, and error handling.
 *
 * Key concepts:
 * - Mongoose is an ODM (Object Document Mapper) for MongoDB
 * - It provides schema validation, type casting, and query building
 * - Connection pooling is handled automatically
 */

import mongoose from 'mongoose';
import config from './env.js';
import logger from '../utils/logger.js';

/**
 * Connect to MongoDB database
 *
 * @returns {Promise} Mongoose connection promise
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(config.mongodbUri);

    logger.info(`MongoDB Connected: ${conn.connection.host}`);

    // Handle connection events
    mongoose.connection.on('error', (err) => {
      logger.error('MongoDB connection error:', err);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected');
    });

    // Graceful shutdown handling
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      logger.info('MongoDB connection closed through app termination');
      process.exit(0);
    });

    return conn;
  } catch (error) {
    logger.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

/**
 * Disconnect from MongoDB
 *
 * @returns {Promise}
 */
const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    logger.info('MongoDB disconnected');
  } catch (error) {
    logger.error('Error disconnecting MongoDB:', error.message);
    throw error;
  }
};

export { connectDB, disconnectDB };
