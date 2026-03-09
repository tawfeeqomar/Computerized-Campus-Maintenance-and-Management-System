# 📡 API Documentation

Complete API reference for Cascade backend endpoints. Use this for frontend integration and external app connections.

---

## 📋 Overview

**Base URL (Development):** `http://localhost:3000/api`  
**Base URL (Production):** `https://your-domain.com/api`

**Authentication:** Bearer token (JWT)  
**Content-Type:** `application/json`  
**Response Format:** JSON

---

## 🔐 Authentication

### POST `/auth/login`

Login with email and password.

**Request:**
```json
{
  "email": "user@college.edu",
  "password": "yourpassword"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "clxxx...",
      "email": "user@college.edu",
      "name": "John Doe",
      "role": "student",
      "department": "Computer Science",
      "avatar": "https://...",
      "createdAt": "2025-01-01T00:00:00.000Z",
      "updatedAt": "2025-01-01T00:00:00.000Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Response (401):**
```json
{
  "success": false,
  "error": "Invalid credentials"
}
```

**Example:**
```typescript
const response = await fetch('http://localhost:3000/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 's1012025@college.edu',
    password: 'password123'
  })
})

const { data } = await response.json()
// Save token: localStorage.setItem('token', data.token)
```

---

### POST `/auth/register`

Register a new user (if enabled).

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@college.edu",
  "password": "SecurePass123!",
  "role": "student",
  "department": "Computer Science"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "user": { /* user object */ },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

**Response (400):**
```json
{
  "success": false,
  "error": "Email already exists"
}
```

---

### POST `/auth/logout`

Logout and invalidate token.

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### POST `/auth/refresh`

Refresh expired token.

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

## 📝 Posts/Issues

### GET `/posts`

Get all posts (with optional filters).

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `status` (optional): `posted` | `working` | `resolved`
- `author` (optional): User ID
- `limit` (optional): Number of posts (default: 50)
- `offset` (optional): Pagination offset (default: 0)
- `sort` (optional): `createdAt` | `updatedAt` (default: `createdAt`)
- `order` (optional): `asc` | `desc` (default: `desc`)

**Example Request:**
```
GET /api/posts?status=posted&limit=20&sort=createdAt&order=desc
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Broken AC in Room 301",
      "description": "The air conditioning unit is not working",
      "status": "posted",
      "priority": "high",
      "roomNumber": "301A",
      "authorId": "clxxx...",
      "authorName": "John Doe",
      "authorEmail": "john@college.edu",
      "authorAvatar": "https://...",
      "assignedTo": null,
      "images": [
        "https://s3.amazonaws.com/cascade/image1.jpg"
      ],
      "createdAt": "2025-01-15T10:30:00.000Z",
      "updatedAt": "2025-01-15T10:30:00.000Z",
      "resolvedAt": null,
      "resolvedBy": null
    }
  ],
  "pagination": {
    "total": 45,
    "limit": 20,
    "offset": 0,
    "page": 1,
    "pages": 3
  }
}
```

---

### GET `/posts/:id`

Get a single post by ID.

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Broken AC in Room 301",
    /* ... full post object ... */
  }
}
```

**Response (404):**
```json
{
  "success": false,
  "error": "Post not found"
}
```

---

### POST `/posts`

Create a new post/issue.

**Headers:**
```
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**Request Body (multipart):**
```
title: "Broken AC in Room 301"
description: "The air conditioning unit is not working..."
roomNumber: "301A"
priority: "high"
images: [File, File] // Optional, max 3 files
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Broken AC in Room 301",
    /* ... full post object ... */
  }
}
```

**Response (400):**
```json
{
  "success": false,
  "error": "Validation failed",
  "details": [
    {
      "field": "title",
      "message": "Title must be at least 5 characters"
    }
  ]
}
```

**Example:**
```typescript
const formData = new FormData()
formData.append('title', 'Broken AC in Room 301')
formData.append('description', 'The air conditioning unit is not working')
formData.append('roomNumber', '301A')
formData.append('priority', 'high')
formData.append('images', fileInput.files[0])

const response = await fetch('http://localhost:3000/api/posts', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
})
```

---

### PUT `/posts/:id`

Update an existing post.

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "status": "working",
  "priority": "high",
  "assignedTo": "clxxx..."
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": 1,
    /* ... updated post object ... */
  }
}
```

**Response (403):**
```json
{
  "success": false,
  "error": "You don't have permission to edit this post"
}
```

---

### DELETE `/posts/:id`

Delete a post.

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Post deleted successfully"
}
```

**Response (403):**
```json
{
  "success": false,
  "error": "You don't have permission to delete this post"
}
```

---

## 📊 Statistics

### GET `/posts/statistics`

Get overall post statistics.

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "total": 150,
    "posted": 45,
    "working": 32,
    "resolved": 73,
    "resolvedToday": 5,
    "resolvedThisWeek": 23,
    "avgResolveTime": 24.5
  }
}
```

---

### GET `/posts/statistics/user/:userId`

Get statistics for a specific user.

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "userId": "clxxx...",
    "totalIssuesPosted": 12,
    "resolvedIssues": 8,
    "pendingIssues": 4,
    "averageResolveTime": 18.5
  }
}
```

---

## 👤 Users

### GET `/users/me`

Get current user profile.

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "id": "clxxx...",
    "email": "user@college.edu",
    "name": "John Doe",
    "role": "student",
    "department": "Computer Science",
    "avatar": "https://...",
    "createdAt": "2025-01-01T00:00:00.000Z",
    "updatedAt": "2025-01-01T00:00:00.000Z"
  }
}
```

---

### PUT `/users/me`

Update current user profile.

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "name": "John Smith",
  "department": "Electrical Engineering"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    /* ... updated user object ... */
  }
}
```

---

### GET `/users/:id`

Get user by ID (HOD/Department only).

**Headers:**
```
Authorization: Bearer {token}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    /* ... user object ... */
  }
}
```

**Response (403):**
```json
{
  "success": false,
  "error": "Insufficient permissions"
}
```

---

## 🔔 Webhooks

### POST `/webhooks`

Register a webhook endpoint.

**Headers:**
```
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "url": "https://your-app.com/webhooks/cascade",
  "events": ["post.created", "post.updated", "post.resolved"],
  "secret": "your-webhook-secret"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "webhook_xxx",
    "url": "https://your-app.com/webhooks/cascade",
    "events": ["post.created", "post.updated", "post.resolved"],
    "createdAt": "2025-01-15T10:30:00.000Z"
  }
}
```

---

### Webhook Payload Format

When an event occurs, we'll POST to your webhook URL:

**Headers:**
```
Content-Type: application/json
X-Cascade-Signature: sha256=xxx (HMAC of payload with your secret)
X-Cascade-Event: post.created
```

**Payload:**
```json
{
  "event": "post.created",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "data": {
    "post": {
      /* ... full post object ... */
    },
    "user": {
      "id": "clxxx...",
      "name": "John Doe",
      "email": "john@college.edu"
    }
  }
}
```

**Event Types:**
- `post.created` - New post created
- `post.updated` - Post status/details updated
- `post.resolved` - Post marked as resolved
- `post.deleted` - Post deleted
- `user.registered` - New user registered

---

## 🔍 Search

### GET `/search`

Search posts by keyword.

**Headers:**
```
Authorization: Bearer {token}
```

**Query Parameters:**
- `q` (required): Search query
- `limit` (optional): Results limit (default: 20)
- `offset` (optional): Pagination offset

**Example:**
```
GET /api/search?q=broken%20AC&limit=10
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      /* ... post objects matching query ... */
    }
  ],
  "meta": {
    "query": "broken AC",
    "total": 5,
    "limit": 10,
    "offset": 0
  }
}
```

---

## 📁 File Upload

### POST `/upload`

Upload images (used internally by POST `/posts`).

**Headers:**
```
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**Request:**
```
files: [File, File, File] // Max 3 files, 5MB each
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "urls": [
      "https://s3.amazonaws.com/cascade/image1.jpg",
      "https://s3.amazonaws.com/cascade/image2.jpg"
    ]
  }
}
```

**Response (400):**
```json
{
  "success": false,
  "error": "File too large (max 5MB)"
}
```

---

## 🏥 Health Check

### GET `/health`

Check API health status.

**No authentication required**

**Response (200):**
```json
{
  "status": "ok",
  "timestamp": "2025-01-15T10:30:00.000Z",
  "services": {
    "database": "ok",
    "redis": "ok",
    "storage": "ok"
  },
  "uptime": 86400,
  "version": "1.0.0"
}
```

---

## 🚫 Error Responses

### Error Format

All errors follow this structure:

```json
{
  "success": false,
  "error": "Error message",
  "details": {} // Optional additional info
}
```

### HTTP Status Codes

| Code | Meaning | Example |
|------|---------|---------|
| 200 | Success | Request completed successfully |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Validation failed, missing fields |
| 401 | Unauthorized | Invalid or missing token |
| 403 | Forbidden | Insufficient permissions |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Duplicate entry (e.g., email exists) |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Server Error | Internal server error |
| 503 | Service Unavailable | Server maintenance |

---

## 🔑 Rate Limiting

**Limits:**
- Authenticated: 100 requests per 15 minutes
- Unauthenticated: 20 requests per 15 minutes

**Headers (included in response):**
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642252800
```

**When exceeded:**
```json
{
  "success": false,
  "error": "Rate limit exceeded",
  "retryAfter": 300
}
```

---

## 📦 SDK / Client Libraries

### JavaScript/TypeScript

```typescript
// Install
npm install cascade-client

// Usage
import { CascadeClient } from 'cascade-client'

const client = new CascadeClient({
  baseUrl: 'http://localhost:3000/api',
  token: 'your-jwt-token'
})

// Login
const { user, token } = await client.auth.login({
  email: 'user@college.edu',
  password: 'password'
})

// Get posts
const posts = await client.posts.list({
  status: 'posted',
  limit: 20
})

// Create post
const post = await client.posts.create({
  title: 'Broken AC',
  description: 'AC not working',
  roomNumber: '301A'
})

// Update post
await client.posts.update(post.id, {
  status: 'working'
})

// Delete post
await client.posts.delete(post.id)
```

---

## 🧪 Testing with cURL

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"s1012025@college.edu","password":"S!9f_t8GpvL2"}'
```

### Get Posts
```bash
curl -X GET http://localhost:3000/api/posts \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Create Post
```bash
curl -X POST http://localhost:3000/api/posts \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Broken AC in Room 301",
    "description": "The air conditioning unit is not working",
    "roomNumber": "301A",
    "priority": "high"
  }'
```

### Update Post
```bash
curl -X PUT http://localhost:3000/api/posts/1 \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"working"}'
```

### Delete Post
```bash
curl -X DELETE http://localhost:3000/api/posts/1 \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 🔐 API Key Authentication

For server-to-server integrations, use API keys instead of JWT:

**Headers:**
```
X-API-Key: your-api-secret-key
```

**Generate API Key:**
```bash
POST /api/keys
Authorization: Bearer {admin-token}

{
  "name": "My Integration",
  "permissions": ["posts:read", "posts:write"]
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "key": "sk_live_xxx...",
    "name": "My Integration",
    "createdAt": "2025-01-15T10:30:00.000Z"
  }
}
```

---

## 📚 Additional Resources

- **OpenAPI Spec:** `/api/openapi.json`
- **Postman Collection:** `/api/postman.json`
- **GraphQL Endpoint:** `/api/graphql` (if implemented)

---

## 💡 Best Practices

### 1. Always Check Response Status
```typescript
const response = await fetch('/api/posts')
if (!response.ok) {
  const error = await response.json()
  throw new Error(error.error)
}
```

### 2. Handle Token Expiry
```typescript
// Interceptor to refresh token
if (response.status === 401) {
  const newToken = await refreshToken()
  // Retry request with new token
}
```

### 3. Implement Retry Logic
```typescript
async function fetchWithRetry(url, options, retries = 3) {
  try {
    return await fetch(url, options)
  } catch (error) {
    if (retries > 0) {
      await sleep(1000)
      return fetchWithRetry(url, options, retries - 1)
    }
    throw error
  }
}
```

### 4. Use Pagination
```typescript
// Don't fetch all posts at once
const posts = await client.posts.list({ limit: 20, offset: 0 })

// Load more
const morePosts = await client.posts.list({ limit: 20, offset: 20 })
```

### 5. Validate on Client Side
```typescript
// Validate before sending to API
const validation = createPostSchema.safeParse(data)
if (!validation.success) {
  // Show validation errors
  return
}

// Then send to API
await client.posts.create(data)
```

---

**For questions or issues, refer to [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)**

