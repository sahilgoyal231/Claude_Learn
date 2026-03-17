/**
 * Post Service
 *
 * Business logic for post operations.
 * Handles CRUD, publishing, liking, and post queries.
 */

import Post from '../models/Post.js';
import AppError from '../utils/AppError.js';
import logger from '../utils/logger.js';

/**
 * Get post by ID
 *
 * @param {string} postId - Post ID
 * @param {boolean} populate - Whether to populate author
 * @returns {Object} Post document
 */
export const getPostById = async (postId, populate = true) => {
  let query = Post.findById(postId);

  if (populate) {
    query = query.populate('author', 'name email avatar');
  }

  const post = await query;

  if (!post) {
    throw new AppError('Post not found', 404);
  }

  return post;
};

/**
 * Get all posts with pagination and filtering
 *
 * @param {Object} options - Query options
 * @returns {Object} Paginated posts
 */
export const getAllPosts = async (options = {}) => {
  const {
    page = 1,
    limit = 10,
    sort = '-createdAt',
    status = 'published',
    author,
    tag,
    search
  } = options;

  const query = {};

  // Filter by status
  if (status) {
    query.status = status;
  }

  // Filter by author
  if (author) {
    query.author = author;
  }

  // Filter by tag
  if (tag) {
    query.tags = tag;
  }

  // Text search
  if (search) {
    query.$text = { $search: search };
  }

  let postsQuery = Post.find(query).populate('author', 'name email avatar');

  // Apply sort
  postsQuery = postsQuery.sort(sort);

  // Apply pagination
  const posts = await postsQuery
    .limit(limit)
    .skip((page - 1) * limit);

  const total = await Post.countDocuments(query);

  return {
    docs: posts,
    page,
    limit,
    totalDocs: total,
    totalPages: Math.ceil(total / limit),
    hasPrevPage: page > 1,
    hasNextPage: page < Math.ceil(total / limit)
  };
};

/**
 * Create a new post
 *
 * @param {Object} postData - Post data
 * @returns {Object} Created post
 */
export const createPost = async (postData) => {
  const post = await Post.create(postData);

  logger.info(`Post created: ${post._id} by ${post.author}`);

  return post;
};

/**
 * Update post
 *
 * @param {string} postId - Post ID
 * @param {Object} updateData - Fields to update
 * @returns {Object} Updated post
 */
export const updatePost = async (postId, updateData) => {
  const post = await getPostById(postId, false);

  Object.assign(post, updateData);
  await post.save();

  logger.info(`Post updated: ${post._id}`);

  return post;
};

/**
 * Delete post
 *
 * @param {string} postId - Post ID
 * @returns {Promise<void>}
 */
export const deletePost = async (postId) => {
  const post = await getPostById(postId, false);
  await post.deleteOne();

  logger.info(`Post deleted: ${post._id}`);
};

/**
 * Publish post
 *
 * @param {string} postId - Post ID
 * @returns {Object} Published post
 */
export const publishPost = async (postId) => {
  const post = await getPostById(postId, false);

  if (post.status === 'published') {
    throw new AppError('Post is already published', 400);
  }

  post.status = 'published';
  post.publishedAt = new Date();
  await post.save();

  logger.info(`Post published: ${post._id}`);

  return post;
};

/**
 * Like a post
 *
 * @param {string} postId - Post ID
 * @param {string} userId - User ID
 * @returns {Object} Updated post
 */
export const likePost = async (postId, userId) => {
  const post = await getPostById(postId, false);

  await post.like(userId);

  logger.info(`Post liked: ${post._id} by user ${userId}`);

  return post;
};

/**
 * Unlike a post
 *
 * @param {string} postId - Post ID
 * @param {string} userId - User ID
 * @returns {Object} Updated post
 */
export const unlikePost = async (postId, userId) => {
  const post = await getPostById(postId, false);

  await post.unlike(userId);

  logger.info(`Post unliked: ${post._id} by user ${userId}`);

  return post;
};

/**
 * Increment post views
 *
 * @param {string} postId - Post ID
 * @returns {Object} Updated post
 */
export const incrementViews = async (postId) => {
  const post = await getPostById(postId, false);

  await post.incrementViews();

  return post;
};

/**
 * Get posts by author
 *
 * @param {string} authorId - Author ID
 * @param {string} status - Post status
 * @returns {Array} Posts
 */
export const getPostsByAuthor = async (authorId, status = 'published') => {
  const posts = await Post.find({ author: authorId, status })
    .sort('-createdAt')
    .populate('author', 'name email');

  return posts;
};

/**
 * Get trending posts
 *
 * @param {number} limit - Max results
 * @returns {Array} Trending posts
 */
export const getTrendingPosts = async (limit = 5) => {
  const posts = await Post.find({ status: 'published' })
    .sort('-views')
    .limit(limit)
    .populate('author', 'name email');

  return posts;
};

export default {
  getPostById,
  getAllPosts,
  createPost,
  updatePost,
  deletePost,
  publishPost,
  likePost,
  unlikePost,
  incrementViews,
  getPostsByAuthor,
  getTrendingPosts
};
