# Production-Ready Backend API

A complete backend project built with Express.js and MongoDB that demonstrates essential concepts of modern backend development. This project is designed to take you from beginner to expert by covering all fundamental patterns and best practices.

## Table of Contents

1. [Architecture Overview](#architecture-overview)
2. [Project Structure](#project-structure)
3. [Request Flow](#request-flow)
4. [Key Concepts](#key-concepts)
5. [Setup & Installation](#setup--installation)
6. [API Endpoints](#api-endpoints)
7. [Authentication Flow](#authentication-flow)
8. [Testing](#testing)
9. [Security Features](#security-features)
10. [Deployment](#deployment)

---

## Architecture Overview

This project uses the **MVC (Model-View-Controller)** pattern with a layered architecture:

```
┌─────────────────────────────────────────────────────────────┐
│                         Client                              │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      Middleware Layer                       │
│         (CORS, Helmet, Auth, Rate Limiting, Error)          │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                        Routes Layer                         │
│              (Maps URLs to Controllers)                     │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                      Controller Layer                       │
│           (Handle HTTP req/res, call Services)              │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                       Service Layer                         │
│              (Business Logic, Validation)                   │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                        Model Layer                          │
│              (Database Schema, Operations)                  │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                         MongoDB                             │
└─────────────────────────────────────────────────────────────┘
```

---

## Project Structure

```
backend/
├── src/
│   ├── config/          # Configuration files
│   │   ├── database.js  # MongoDB connection setup
│   │   ├── env.js       # Environment variable loader
│   │   └── cors.js      # CORS options
│   ├── controllers/     # Request handlers
│   │   ├── auth.controller.js
│   │   ├── user.controller.js
│   │   └── post.controller.js
│   ├── middlewares/     # Middleware functions
│   │   ├── auth.js      # JWT verification
│   │   ├── error.js     # Global error handler
│   │   ├── validation.js# Input validation helpers
│   │   └── rateLimiter.js
│   ├── models/          # Database schemas
│   │   ├── User.js      # User schema with password hashing
│   │   ├── Post.js      # Post schema with references
│   │   └── Token.js     # Token schema with TTL index
│   ├── routes/          # API route definitions
│   │   ├── auth.routes.js
│   │   ├── user.routes.js
│   │   └── post.routes.js
│   ├── services/        # Business logic
│   │   ├── auth.service.js
│   │   ├── user.service.js
│   │   └── post.service.js
│   ├── utils/           # Helper utilities
│   │   ├── apiResponse.js   # Consistent response format
│   │   ├── asyncHandler.js  # Async error wrapper
│   │   ├── AppError.js      # Custom error class
│   │   └── logger.js        # Winston logger
│   ├── validators/      # Request validation rules
│   │   ├── auth.validator.js
│   │   ├── user.validator.js
│   │   └── post.validator.js
│   ├── app.js           # Express app configuration
│   └── server.js        # Entry point
├── tests/
│   ├── unit/
│   └── integration/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Request Flow

### Complete Request Lifecycle

```
Client Request
    │
    ▼
┌──────────────────────────────────────────────────────────────┐
│ 1. CORS Middleware                                           │
│    - Checks if origin is allowed                             │
│    - Adds CORS headers to response                          │
└──────────────────────────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────────────────────────┐
│ 2. Helmet Middleware                                         │
│    - Sets security HTTP headers                              │
│    - Protects against XSS, clickjacking, etc.               │
└──────────────────────────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────────────────────────┐
│ 3. Rate Limiter                                              │
│    - Checks if request count exceeds limit                  │
│    - Returns 429 if too many requests                        │
└──────────────────────────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────────────────────────┐
│ 4. Body Parser                                               │
│    - Parses JSON request body                                │
│    - Makes data available as req.body                        │
└──────────────────────────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────────────────────────┐
│ 5. Authentication Middleware (if protected route)            │
│    - Extracts JWT from Authorization header                  │
│    - Verifies token signature                                │
│    - Fetches user from database                              │
│    - Attaches user to req.user                               │
└──────────────────────────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────────────────────────┐
│ 6. Validation Middleware                                    │
│    - Validates request body/params                           │
│    - Sanitizes input data                                    │
│    - Returns 400 if validation fails                         │
└──────────────────────────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────────────────────────┐
│ 7. Route Handler                                            │
│    - Matches URL to controller function                      │
└──────────────────────────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────────────────────────┐
│ 8. Controller                                               │
│    - Extracts data from req.body/req.params                  │
│    - Calls appropriate service method                        │
│    - Handles any errors                                      │
│    - Sends response using ApiResponse utility                │
└──────────────────────────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────────────────────────┐
│ 9. Service                                                  │
│    - Implements business logic                               │
│    - Calls model methods for database operations             │
│    - Returns result or throws AppError                       │
└──────────────────────────────────────────────────────────────┘
    │
    ▼
┌──────────────────────────────────────────────────────────────┐
│ 10. Model                                                   │
│    - Performs database query                                 │
│    - Applies schema validation                               │
│    - Returns document(s)                                     │
└──────────────────────────────────────────────────────────────┘
    │
    ▼
Response sent back to client

```

---

## Key Concepts

### 1. Middleware Chain

Middleware functions have access to the request (`req`), response (`res`), and the next middleware (`next`). They can:
- Execute any code
- Modify request/response objects
- End the request-response cycle
- Call the next middleware

```javascript
// Example middleware
const authMiddleware = async (req, res, next) => {
  // 1. Get token from header
  const token = req.headers.authorization?.split(' ')[1];

  // 2. Verify token
  const decoded = jwt.verify(token, SECRET);

  // 3. Get user
  req.user = await User.findById(decoded.sub);

  // 4. Call next middleware
  next();
};
```

### 2. Controller-Service-Repository Pattern

**Controller**: Handles HTTP-specific logic
```javascript
// Thin controller - delegates to service
export const getUser = asyncHandler(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  ApiResponse.success(res, user, 200);
});
```

**Service**: Contains business logic
```javascript
// Business logic in service
export const getUserById = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }
  return user;
};
```

**Model**: Database operations
```javascript
// Schema and database operations
const userSchema = new mongoose.Schema({
  name: String,
  email: String
});
```

### 3. Error Handling

**Custom AppError class:**
```javascript
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}
```

**Global error handler:**
```javascript
// Catches all errors and formats consistently
export const errorHandler = (err, req, res, next) => {
  // Log error
  logger.error(err.message);

  // Send formatted response
  res.status(err.statusCode).json({
    success: false,
    message: err.message
  });
};
```

### 4. JWT Authentication

**Token generation:**
```javascript
const accessToken = jwt.sign(
  { sub: userId },
  SECRET,
  { expiresIn: '15m' }
);
```

**Token verification:**
```javascript
const decoded = jwt.verify(token, SECRET);
const user = await User.findById(decoded.sub);
```

---

## Setup & Installation

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm or yarn

### Installation Steps

1. **Clone and navigate to project:**
   ```bash
   cd backend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create environment file:**
   ```bash
   cp .env.example .env
   ```

4. **Update environment variables:**
   ```env
   PORT=3000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/backend_api
   JWT_SECRET=your_secret_key
   ```

5. **Start MongoDB:**
   ```bash
   # If using local MongoDB
   mongod
   ```

6. **Run the server:**
   ```bash
   # Development mode (with auto-reload)
   npm run dev

   # Production mode
   npm start
   ```

7. **Verify server is running:**
   - Open browser to `http://localhost:3000/health`
   - Should see: `{"success": true, "message": "Server is running"}`

---

## API Endpoints

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/register` | Register new user | No |
| POST | `/api/auth/login` | Login user | No |
| POST | `/api/auth/refresh` | Refresh access token | No |
| POST | `/api/auth/forgot-password` | Request password reset | No |
| POST | `/api/auth/reset-password` | Reset password with token | No |
| POST | `/api/auth/verify-email` | Verify email address | No |
| POST | `/api/auth/logout` | Logout user | Yes |
| POST | `/api/auth/logout-all` | Logout all devices | Yes |
| GET | `/api/auth/me` | Get current user | Yes |

### User Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/users/:id` | Get user by ID | No |
| GET | `/api/users` | Get all users (paginated) | No |
| GET | `/api/users/me` | Get current profile | Yes |
| PATCH | `/api/users/me` | Update profile | Yes |
| PATCH | `/api/users/me/password` | Update password | Yes |
| DELETE | `/api/users/me` | Delete account | Yes |
| GET | `/api/users/search?q=name` | Search users | No |

### Post Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/posts` | Get all posts | No |
| GET | `/api/posts/:id` | Get single post | No |
| GET | `/api/posts/trending` | Get trending posts | No |
| POST | `/api/posts` | Create post | Yes |
| PATCH | `/api/posts/:id` | Update post | Yes |
| DELETE | `/api/posts/:id` | Delete post | Yes |
| PATCH | `/api/posts/:id/publish` | Publish post | Yes |
| POST | `/api/posts/:id/like` | Like post | Yes |
| POST | `/api/posts/:id/unlike` | Unlike post | Yes |

---

## Authentication Flow

### 1. Registration

```
Client → POST /api/auth/register {name, email, password}
  │
  ▼
Validate input (express-validator)
  │
  ▼
Check if email exists
  │
  ▼
Hash password (bcrypt, 12 rounds)
  │
  ▼
Create user in database
  │
  ▼
Generate JWT tokens (access + refresh)
  │
  ▼
Store refresh token hash in database
  │
  ▼
Return {user, tokens}
```

### 2. Login

```
Client → POST /api/auth/login {email, password}
  │
  ▼
Find user with password
  │
  ▼
Compare password with hash
  │
  ▼
Generate JWT tokens
  │
  ▼
Store refresh token
  │
  ▼
Return {user, tokens}
```

### 3. Protected Route Access

```
Client → GET /api/users/me
  │
  Headers: {Authorization: "Bearer <token>"}
  │
  ▼
protect middleware:
  - Extract token from header
  - Verify JWT signature
  - Fetch user from DB
  - Attach to req.user
  │
  ▼
Controller accesses req.user
  │
  ▼
Return user data
```

### 4. Token Refresh

```
Client → POST /api/auth/refresh {refreshToken}
  │
  ▼
Find refresh token in database
  │
  ▼
Verify token not expired/revoked
  │
  ▼
Generate new access token
  │
  ▼
Return {accessToken, refreshToken}
```

---

## Testing

### Run All Tests

```bash
npm test
```

### Run Unit Tests

```bash
npm run test:unit
```

### Run Integration Tests

```bash
npm run test:integration
```

### Watch Mode

```bash
npm run test:watch
```

### Test Structure

```
tests/
├── unit/
│   ├── models/
│   │   └── user.test.js
│   ├── services/
│   │   ├── auth.service.test.js
│   │   └── user.service.test.js
│   └── utils/
│       ├── AppError.test.js
│       └── apiResponse.test.js
└── integration/
    ├── auth.test.js
    ├── user.test.js
    └── posts.test.js
```

### Example Test

```javascript
// tests/integration/auth.test.js
import request from 'supertest';
import app from '../../src/app.js';

describe('POST /api/auth/register', () => {
  it('should register a new user', async () => {
    const userData = {
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123'
    };

    const res = await request(app)
      .post('/api/auth/register')
      .send(userData);

    expect(res.statusCode).toBe(201);
    expect(res.body.data.user.email).toBe('test@example.com');
    expect(res.body.data.tokens.accessToken).toBeDefined();
  });
});
```

---

## Security Features

### 1. Helmet (Security Headers)

Sets various HTTP headers for security:
- `X-DNS-Prefetch-Control`: Disable DNS prefetching
- `X-Frame-Options`: Prevent clickjacking
- `X-Content-Type-Options`: Prevent MIME sniffing
- `Strict-Transport-Security`: Force HTTPS

### 2. CORS (Cross-Origin Resource Sharing)

Controls which origins can access the API:
```javascript
// In production, specify exact origins
corsOptions = {
  origin: ['https://yourdomain.com'],
  credentials: true
};
```

### 3. Rate Limiting

Prevents brute force and DoS attacks:
```javascript
// 100 requests per 15 minutes
apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});
```

### 4. Input Validation

Sanitizes and validates all input:
```javascript
// Remove XSS characters
sanitizeString(str) {
  return str.replace(/[<>]/g, '')
            .replace(/javascript:/gi, '');
}
```

### 5. Password Hashing

Uses bcrypt with salt rounds:
```javascript
const salt = await bcrypt.genSalt(12);
const hash = await bcrypt.hash(password, salt);
```

### 6. Token Security

- Tokens are hashed before storage
- TTL indexes auto-delete expired tokens
- Token rotation on password change

---

## Deployment

### Environment Variables for Production

```env
NODE_ENV=production
PORT=3000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/db
JWT_SECRET=<strong-random-secret>
ALLOWED_ORIGINS=https://yourdomain.com
```

### Using PM2 (Process Manager)

```bash
# Install PM2
npm install -g pm2

# Start server
pm2 start src/server.js --name backend-api

# View logs
pm2 logs backend-api

# Monitor
pm2 monit
```

### Docker Deployment

```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .

EXPOSE 3000

CMD ["node", "src/server.js"]
```

```bash
# Build and run
docker build -t backend-api .
docker run -p 3000:3000 --env-file .env backend-api
```

### Deployment Checklist

- [ ] Set strong JWT_SECRET
- [ ] Configure MongoDB connection string
- [ ] Set allowed CORS origins
- [ ] Enable HTTPS
- [ ] Configure rate limiting
- [ ] Set up log aggregation
- [ ] Configure monitoring/alerting
- [ ] Set up CI/CD pipeline

---

## Learning Resources

### Express.js
- [Express Documentation](https://expressjs.com/)
- [Express Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)

### MongoDB/Mongoose
- [Mongoose Documentation](https://mongoosejs.com/)
- [MongoDB Documentation](https://docs.mongodb.com/)

### JWT
- [JWT.io](https://jwt.io/)
- [Auth0 JWT Handbook](https://auth0.com/resources/ebooks/jwt-handbook)

### Security
- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Helmet.js Documentation](https://helmetjs.github.io/)

---

## License

ISC
