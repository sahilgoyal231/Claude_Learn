/**
 * Post Routes
 *
 * Defines all post-related endpoints.
 *
 * Routes:
 * GET    /api/posts                  - Get all posts (paginated)
 * GET    /api/posts/:id              - Get post by ID
 * POST   /api/posts                  - Create new post
 * PATCH  /api/posts/:id              - Update post
 * DELETE /api/posts/:id              - Delete post
 * PATCH  /api/posts/:id/publish      - Publish post
 * POST   /api/posts/:id/like         - Like post
 * POST   /api/posts/:id/unlike       - Unlike post
 * GET    /api/posts/user/my-posts    - Get my posts
 * GET    /api/posts/trending         - Get trending posts
 *
 * Admin routes:
 * GET    /api/posts/admin/all        - Get all posts (including drafts)
 * DELETE /api/posts/admin/:id        - Admin delete any post
 */

import express from 'express';
import * as postController from '../controllers/post.controller.js';
import { protect, admin } from '../middlewares/auth.js';
import {
  getPostIdValidator,
  createPostValidator,
  updatePostValidator,
  deletePostValidator,
  getPostsQueryValidator,
  likePostValidator,
  publishPostValidator
} from '../validators/post.validator.js';
import { apiLimiter, createLimiter } from '../middlewares/rateLimiter.js';

const router = express.Router();

// Public routes
router.get('/', getPostsQueryValidator, postController.getAllPosts);
router.get('/trending', postController.getTrendingPosts);
router.get('/:id', getPostIdValidator, postController.getPost);

// Protected routes
router.post('/', protect, createLimiter, createPostValidator, postController.createPost);
router.patch('/:id', protect, updatePostValidator, postController.updatePost);
router.delete('/:id', protect, deletePostValidator, postController.deletePost);
router.patch('/:id/publish', protect, publishPostValidator, postController.publishPost);
router.post('/:id/like', protect, likePostValidator, postController.likePost);
router.post('/:id/unlike', protect, likePostValidator, postController.unlikePost);
router.get('/user/my-posts', protect, postController.getMyPosts);

// Admin routes
router.get('/admin/all', protect, admin, postController.adminGetAllPosts);
router.delete('/admin/:id', protect, admin, deletePostValidator, postController.adminDeletePost);

export default router;
