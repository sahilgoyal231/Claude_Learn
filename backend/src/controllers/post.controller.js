/**
 * Post Controller
 *
 * Handles HTTP requests for post operations.
 */

import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/apiResponse.js';
import * as postService from '../services/post.service.js';
import logger from '../utils/logger.js';

/**
 * Get post by ID
 * GET /api/posts/:id
 */
export const getPost = asyncHandler(async (req, res) => {
  const post = await postService.getPostById(req.params.id);

  // Increment views
  await postService.incrementViews(req.params.id);

  ApiResponse.success(res, post, 200, 'Post retrieved successfully');
});

/**
 * Get all posts
 * GET /api/posts
 *
 * Query params: page, limit, status, author, tag, search, sort
 */
export const getAllPosts = asyncHandler(async (req, res) => {
  const options = {
    page: req.query.page,
    limit: req.query.limit,
    status: req.query.status,
    author: req.query.author,
    tag: req.query.tag,
    search: req.query.search,
    sort: req.query.sort
  };

  const result = await postService.getAllPosts(options);

  ApiResponse.paginated(res, result, 'Posts retrieved successfully');
});

/**
 * Create new post
 * POST /api/posts
 *
 * Request body: { title, content, excerpt, tags, category, status }
 */
export const createPost = asyncHandler(async (req, res) => {
  const postData = {
    ...req.body,
    author: req.user._id
  };

  const post = await postService.createPost(postData);

  logger.info(`Post created: ${post._id} by ${req.user.email}`);

  ApiResponse.success(res, post, 201, 'Post created successfully');
});

/**
 * Update post
 * PATCH /api/posts/:id
 *
 * Request body: Fields to update
 */
export const updatePost = asyncHandler(async (req, res) => {
  const post = await postService.updatePost(req.params.id, req.body);

  logger.info(`Post updated: ${post._id}`);

  ApiResponse.success(res, post, 200, 'Post updated successfully');
});

/**
 * Delete post
 * DELETE /api/posts/:id
 */
export const deletePost = asyncHandler(async (req, res) => {
  await postService.deletePost(req.params.id);

  logger.info(`Post deleted: ${req.params.id}`);

  ApiResponse.success(res, null, 200, 'Post deleted successfully');
});

/**
 * Publish post
 * PATCH /api/posts/:id/publish
 */
export const publishPost = asyncHandler(async (req, res) => {
  const post = await postService.publishPost(req.params.id);

  logger.info(`Post published: ${post._id}`);

  ApiResponse.success(res, post, 200, 'Post published successfully');
});

/**
 * Like post
 * POST /api/posts/:id/like
 */
export const likePost = asyncHandler(async (req, res) => {
  const post = await postService.likePost(req.params.id, req.user._id);

  logger.info(`Post liked: ${req.params.id} by ${req.user.email}`);

  ApiResponse.success(res, post, 200, 'Post liked successfully');
});

/**
 * Unlike post
 * POST /api/posts/:id/unlike
 */
export const unlikePost = asyncHandler(async (req, res) => {
  const post = await postService.unlikePost(req.params.id, req.user._id);

  logger.info(`Post unliked: ${req.params.id} by ${req.user.email}`);

  ApiResponse.success(res, post, 200, 'Post unliked successfully');
});

/**
 * Get user's posts
 * GET /api/posts/user/my-posts
 */
export const getMyPosts = asyncHandler(async (req, res) => {
  const posts = await postService.getPostsByAuthor(req.user._id);

  ApiResponse.success(res, posts, 200, 'Posts retrieved successfully');
});

/**
 * Get trending posts
 * GET /api/posts/trending
 */
export const getTrendingPosts = asyncHandler(async (req, res) => {
  const limit = req.query.limit || 5;
  const posts = await postService.getTrendingPosts(limit);

  ApiResponse.success(res, posts, 200, 'Trending posts retrieved');
});

/**
 * Admin: Get all posts (including drafts)
 * GET /api/posts/admin/all
 */
export const adminGetAllPosts = asyncHandler(async (req, res) => {
  const result = await postService.getAllPosts({ status: null });

  ApiResponse.paginated(res, result, 'All posts retrieved');
});

/**
 * Admin: Delete any post
 * DELETE /api/posts/admin/:id
 */
export const adminDeletePost = asyncHandler(async (req, res) => {
  await postService.deletePost(req.params.id);

  logger.info(`Admin deleted post: ${req.params.id}`);

  ApiResponse.success(res, null, 200, 'Post deleted successfully');
});

export default {
  getPost,
  getAllPosts,
  createPost,
  updatePost,
  deletePost,
  publishPost,
  likePost,
  unlikePost,
  getMyPosts,
  getTrendingPosts,
  adminGetAllPosts,
  adminDeletePost
};
