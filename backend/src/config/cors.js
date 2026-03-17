/**
 * CORS Configuration
 *
 * Cross-Origin Resource Sharing (CORS) allows web applications
 * to make requests to a different domain than the one serving the page.
 *
 * This module configures CORS options for Express.
 *
 * Security considerations:
 * - In production, restrict origins to specific domains
 * - Configure credentials carefully
 * - Set appropriate maxAge for preflight caching
 */

import config from './env.js';

const corsOptions = {
  // Dynamically set origin based on allowed origins from config
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);

    if (config.cors.allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },

  // Allow credentials (cookies, authorization headers, etc)
  credentials: true,

  // Methods to allow
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],

  // Allowed headers
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],

  // Exposed headers (client can access these)
  exposedHeaders: ['X-Request-Id'],

  // Preflight cache duration (in seconds)
  maxAge: 86400
};

// Development mode - more permissive
if (config.nodeEnv === 'development') {
  corsOptions.origin = true; // Allow all origins in development
}

export default corsOptions;
