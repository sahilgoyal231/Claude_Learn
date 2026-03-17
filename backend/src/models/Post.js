/**
 * Post Model
 *
 * Defines the schema for blog posts/articles.
 * Demonstrates relationships (references) and array fields.
 *
 * Key concepts:
 * - ref: Reference to another model (User)
 * - Virtual populate: Get related documents
 * - Schema types: String, Number, Date, Array, ObjectId
 */

import mongoose from 'mongoose';

const postSchema = new mongoose.Schema({
  // Post title
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [3, 'Title must be at least 3 characters'],
    maxlength: [200, 'Title cannot exceed 200 characters']
  },

  // URL slug for SEO-friendly URLs
  slug: {
    type: String,
    unique: true,
    lowercase: true,
    trim: true
  },

  // Post content
  content: {
    type: String,
    required: [true, 'Content is required'],
    minlength: [10, 'Content must be at least 10 characters']
  },

  // Short excerpt/summary
  excerpt: {
    type: String,
    maxlength: [500, 'Excerpt cannot exceed 500 characters']
  },

  // Author reference (links to User model)
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Tags for categorization
  tags: [{
    type: String,
    trim: true
  }],

  // Category
  category: {
    type: String,
    default: 'general'
  },

  // Status
  status: {
    type: String,
    enum: ['draft', 'published', 'archived'],
    default: 'draft'
  },

  // Engagement metrics
  views: {
    type: Number,
    default: 0
  },

  // Likes (array of user IDs who liked)
  likes: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],

  // Featured image URL
  featuredImage: {
    type: String,
    default: ''
  },

  // SEO meta description
  metaDescription: {
    type: String,
    maxlength: [160, 'Meta description cannot exceed 160 characters']
  }
}, {
  timestamps: true
});

// Index for efficient queries
postSchema.index({ slug: 1 });
postSchema.index({ author: 1, status: 1 });
postSchema.index({ createdAt: -1, status: 1 });

// Index for text search
postSchema.index({ title: 'text', content: 'text', tags: 'text' });

/**
 * Generate URL slug from title
 * Runs before save if title is new or modified
 */
postSchema.pre('save', function(next) {
  if (this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '') // Remove special characters
      .replace(/\s+/g, '-')     // Replace spaces with hyphens
      .replace(/-+/g, '-')      // Replace multiple hyphens with single
      .trim() + '-' + Date.now(); // Add timestamp for uniqueness
  }
  next();
});

/**
 * Like a post
 * Adds user to likes array if not already liked
 *
 * @param {ObjectId} userId - User ID
 * @returns {Promise<void>}
 */
postSchema.methods.like = async function(userId) {
  if (!this.likes.includes(userId)) {
    this.likes.push(userId);
    await this.save();
  }
};

/**
 * Unlike a post
 * Removes user from likes array
 *
 * @param {ObjectId} userId - User ID
 * @returns {Promise<void>}
 */
postSchema.methods.unlike = async function(userId) {
  if (this.likes.includes(userId)) {
    this.likes = this.likes.filter(id => !id.equals(userId));
    await this.save();
  }
};

/**
 * Increment view count
 */
postSchema.methods.incrementViews = async function() {
  this.views += 1;
  await this.save();
};

/**
 * Convert to JSON (exclude internal fields)
 */
postSchema.methods.toJSON = function() {
  const post = this.toObject();
  delete post.__v;
  return post;
};

const Post = mongoose.model('Post', postSchema);

export default Post;
