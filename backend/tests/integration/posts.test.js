/**
 * Integration Tests for Posts
 *
 * Tests complete post CRUD flow
 */

import request from 'supertest';
import app from '../../src/app.js';
import User from '../../src/models/User.js';
import Post from '../../src/models/Post.js';

describe('Post Endpoints', () => {
  let authToken;
  let testUser;
  let testPost;

  beforeAll(async () => {
    // Create test user
    testUser = await User.create({
      name: 'Post Author',
      email: 'author@example.com',
      password: 'password123'
    });

    // Login to get token
    const res = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'author@example.com',
        password: 'password123'
      });

    authToken = res.body.data.tokens.accessToken;
  });

  afterAll(async () => {
    await Post.deleteMany({});
    await User.deleteMany({});
  });

  describe('POST /api/posts', () => {
    it('should create a new post', async () => {
      const postData = {
        title: 'Test Post',
        content: 'This is test post content with enough characters.',
        status: 'published'
      };

      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(postData)
        .expect(201);

      expect(res.body.success).toBe(true);
      expect(res.body.data.title).toBe(postData.title);
      expect(res.body.data.author).toBeDefined();

      testPost = res.body.data;
    });

    it('should reject post creation without title', async () => {
      const postData = {
        content: 'Content without title'
      };

      const res = await request(app)
        .post('/api/posts')
        .set('Authorization', `Bearer ${authToken}`)
        .send(postData)
        .expect(400);

      expect(res.body.message).toContain('Title');
    });

    it('should reject post creation without authentication', async () => {
      const postData = {
        title: 'Test Post',
        content: 'Test content'
      };

      const res = await request(app)
        .post('/api/posts')
        .send(postData)
        .expect(401);

      expect(res.body.success).toBe(false);
    });
  });

  describe('GET /api/posts', () => {
    it('should get all published posts', async () => {
      const res = await request(app)
        .get('/api/posts')
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
    });

    it('should get posts with pagination', async () => {
      const res = await request(app)
        .get('/api/posts?limit=5')
        .expect(200);

      expect(res.body.data.length).toBeLessThanOrEqual(5);
    });
  });

  describe('GET /api/posts/:id', () => {
    it('should get single post by ID', async () => {
      const res = await request(app)
        .get(`/api/posts/${testPost._id}`)
        .expect(200);

      expect(res.body.success).toBe(true);
      expect(res.body.data._id).toBe(testPost._id);
    });

    it('should return 404 for non-existent post', async () => {
      const fakeId = '67c075a75e9b3f0e8b9c0000';

      const res = await request(app)
        .get(`/api/posts/${fakeId}`)
        .expect(404);

      expect(res.body.success).toBe(false);
    });
  });

  describe('PATCH /api/posts/:id', () => {
    it('should update own post', async () => {
      const updateData = {
        title: 'Updated Title'
      };

      const res = await request(app)
        .patch(`/api/posts/${testPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .send(updateData)
        .expect(200);

      expect(res.body.data.title).toBe('Updated Title');
    });
  });

  describe('DELETE /api/posts/:id', () => {
    it('should delete own post', async () => {
      // Create a post to delete
      const newPost = await Post.create({
        title: 'Post to Delete',
        content: 'This will be deleted',
        author: testUser._id
      });

      const res = await request(app)
        .delete(`/api/posts/${newPost._id}`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });

  describe('POST /api/posts/:id/like', () => {
    it('should like a post', async () => {
      const res = await request(app)
        .post(`/api/posts/${testPost._id}/like`)
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(res.body.success).toBe(true);
    });
  });
});
