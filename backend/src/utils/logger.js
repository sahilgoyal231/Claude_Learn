/**
 * Logger Utility
 *
 * Winston is a logging library that provides:
 * - Multiple log levels (error, warn, info, debug)
 * - Different transports (console, file, etc.)
 * - Structured logging
 *
 * Log levels (in order of severity):
 * - error: Application errors that need attention
 * - warn: Warning messages, potential issues
 * - info: General operational information
 * - debug: Detailed debugging information
 */

import winston from 'winston';
import config from '../config/env.js';

// Define log levels and colors
const logLevels = {
  error: 0,
  warn: 1,
  info: 2,
  debug: 3
};

const colors = {
  error: 'red',
  warn: 'yellow',
  info: 'green',
  debug: 'blue'
};

winston.addColors(colors);

// Define log format
const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.splat(),
  winston.format.printf(({ level, message, timestamp, stack }) => {
    return `${timestamp} [${level}]: ${stack || message}`;
  })
);

// Create logger instance
const logger = winston.createLogger({
  level: config.nodeEnv === 'development' ? 'debug' : 'info',
  levels: logLevels,

  // Console transport
  transports: [
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format.colorize(),
        logFormat
      )
    })
  ]
});

// In production, also log to file
if (config.nodeEnv === 'production') {
  logger.add(new winston.transports.File({
    filename: 'logs/error.log',
    level: 'error',
    format: logFormat
  }));

  logger.add(new winston.transports.File({
    filename: 'logs/combined.log',
    format: logFormat
  }));
}

export default logger;
