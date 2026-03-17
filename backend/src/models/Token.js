/**
 * Token Model
 *
 * Stores refresh tokens and password reset tokens.
 * Demonstrates TTL indexes for automatic document expiration.
 *
 * Key concepts:
 * - TTL Index: Automatically deletes documents after expiry
 * - Token types: refresh, reset, verification
 * - Token rotation: Invalidate old tokens on new issuance
 */

import mongoose from 'mongoose';
import crypto from 'crypto';

const tokenSchema = new mongoose.Schema({
  // Associated user
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Token type
  type: {
    type: String,
    enum: ['refresh', 'reset', 'verification'],
    required: true
  },

  // Hashed token value (store hash, not raw token)
  token: {
    type: String,
    required: true,
    index: true
  },

  // Token expiry timestamp
  expires: {
    type: Date,
    required: true
  },

  // Whether token has been revoked
  isRevoked: {
    type: Boolean,
    default: false
  },

  // IP address that created the token
  ipAddress: {
    type: String
  },

  // User agent
  userAgent: {
    type: String
  }
}, {
  timestamps: true
});

/**
 * TTL Index - Auto-delete expired tokens
 * Documents are deleted 10 minutes after expires field value
 */
tokenSchema.index({ expires: 1 }, { expireAfterSeconds: 0 });

// Index for efficient lookups
tokenSchema.index({ userId: 1, type: 1, isRevoked: 0 });

/**
 * Generate a secure random token
 *
 * @param {number} length - Token length in bytes
 * @returns {string} Hex-encoded token
 */
tokenSchema.statics.generateToken = function(length = 32) {
  return crypto.randomBytes(length).toString('hex');
};

/**
 * Hash token for storage
 * Never store raw tokens in database
 *
 * @param {string} token - Raw token
 * @returns {string} Hashed token
 */
tokenSchema.statics.hashToken = function(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
};

/**
 * Find and revoke all refresh tokens for a user
 * Call this when user logs out from all devices
 * or when password is changed
 *
 * @param {ObjectId} userId - User ID
 */
tokenSchema.statics.revokeAllUserTokens = async function(userId) {
  await this.updateMany(
    { userId, type: 'refresh' },
    { isRevoked: true }
  );
};

/**
 * Compare token with hash
 *
 * @param {string} candidateToken - Token to verify
 * @returns {boolean}
 */
tokenSchema.methods.compareToken = function(candidateToken) {
  const hashedToken = crypto.createHash('sha256').update(candidateToken).digest('hex');
  return hashedToken === this.token;
};

const Token = mongoose.model('Token', tokenSchema);

export default Token;
