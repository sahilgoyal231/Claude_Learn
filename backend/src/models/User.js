/**
 * User Model
 *
 * Defines the schema for user documents in MongoDB.
 * Includes password hashing, validation, and utility methods.
 *
 * Key concepts:
 * - Schema: Defines structure of documents
 * - Middleware: Hooks that run before/after operations (e.g., pre-save)
 * - Indexes: Improve query performance
 * - Virtuals: Computed properties not saved to DB
 */

import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  // Basic information
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },

  // Email with unique constraint
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },

  // Password with minimum length
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false // Don't return password in queries by default
  },

  // Role for authorization
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user'
  },

  // Profile picture URL
  avatar: {
    type: String,
    default: ''
  },

  // Account status
  isActive: {
    type: Boolean,
    default: true
  },

  // Email verification
  isVerified: {
    type: Boolean,
    default: false
  },

  // Verification token
  verificationToken: String,
  verificationTokenExpires: Date,

  // Password reset
  resetPasswordToken: String,
  resetPasswordExpires: Date,

  // Refresh token
  refreshToken: String
}, {
  // Automatically add createdAt and updatedAt fields
  timestamps: true
});

// Index for efficient email queries
userSchema.index({ email: 1 });

/**
 * Hash password before saving
 * This middleware runs before every save operation
 */
userSchema.pre('save', async function(next) {
  // Only hash if password is new or modified
  if (!this.isModified('password')) {
    return next();
  }

  // Generate salt and hash password
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/**
 * Compare password with hash
 * Instance method to check if provided password matches
 *
 * @param {string} candidatePassword - Password to verify
 * @returns {Promise<boolean>}
 */
userSchema.methods.comparePassword = async function(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

/**
 * Generate password reset token
 * Creates a token that expires in 1 hour
 */
userSchema.methods.generatePasswordResetToken = function() {
  const resetToken = crypto.randomBytes(32).toString('hex');

  this.resetPasswordToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  this.resetPasswordExpires = Date.now() + 3600000; // 1 hour

  return resetToken;
};

// Import crypto for token generation
import crypto from 'crypto';

/**
 * Convert user object to JSON (exclude sensitive data)
 */
userSchema.methods.toJSON = function() {
  const user = this.toObject();
  delete user.password;
  delete user.resetPasswordToken;
  delete user.resetPasswordExpires;
  delete user.verificationToken;
  delete user.verificationTokenExpires;
  delete user.__v;
  return user;
};

const User = mongoose.model('User', userSchema);

export default User;
