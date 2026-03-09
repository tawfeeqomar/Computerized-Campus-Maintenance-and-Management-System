# 🚀 Production-Ready Checklist

Complete guide to making Cascade production-ready with database, security, and self-healing capabilities.

---

## 📋 Day One Requirements

### 1. Database Setup

**Choice: PostgreSQL (Recommended)**
- ✅ Mature, reliable, ACID compliant
- ✅ Excellent JSON support
- ✅ Great with Prisma ORM
- ✅ Free tier: Supabase, Neon, Railway

**Alternative: MongoDB**
- ✅ NoSQL flexibility
- ✅ Good for rapid prototyping
- ⚠️ Less type-safe than PostgreSQL

**Prisma ORM (Type-Safe Database)**
```bash
npm install prisma @prisma/client
npx prisma init
```

**Connection Pooling**
- Use Prisma connection pooling
- Configure max connections (10-20 for small app)
- Auto-reconnect on failure

**Files Needed:**
```
Cascade-1/
├── prisma/
│   ├── schema.prisma    ← Database schema
│   └── migrations/      ← Version-controlled schema changes
└── lib/
    └── db.ts            ← Prisma client instance
```

---

### 2. Database Schema

**Users Table**
```prisma
model User {
  id            String   @id @default(cuid())
  email         String   @unique
  password_hash String
  name          String
  role          String   // 'student' | 'hod' | 'department'
  department    String?
  avatar        String?
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt
  
  posts         Post[]
  sessions      Session[]
}
```

**Posts Table**
```prisma
model Post {
  id              Int      @id @default(autoincrement())
  title           String
  description     String   @db.Text
  status          String   // 'posted' | 'working' | 'resolved'
  priority        String?  // 'low' | 'medium' | 'high' | 'critical'
  roomNumber      String?
  images          String[] // Array of S3 URLs
  
  authorId        String
  author          User     @relation(fields: [authorId], references: [id])
  
  assignedTo      String?
  resolvedAt      DateTime?
  resolvedBy      String?
  deletionDeadline DateTime? // Auto-delete 3 days after resolution
  
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
  
  @@index([authorId])
  @@index([status])
  @@index([createdAt])
}
```

**Sessions Table (For JWT)**
```prisma
model Session {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id])
  token     String   @unique
  expiresAt DateTime
  createdAt DateTime @default(now())
  
  @@index([userId])
  @@index([expiresAt])
}
```

---

### 3. Authorization

**JWT Tokens (Real Authentication)**

**Files:**
```
lib/
├── auth/
│   ├── jwt.ts           ← Token generation/validation
│   ├── password.ts      ← Bcrypt hashing
│   └── middleware.ts    ← Auth middleware
```

**JWT Implementation:**
```typescript
// lib/auth/jwt.ts
import jwt from 'jsonwebtoken'

export function generateToken(userId: string) {
  return jwt.sign(
    { userId, timestamp: Date.now() },
    process.env.JWT_SECRET!,
    { expiresIn: '7d' }
  )
}

export function verifyToken(token: string) {
  return jwt.verify(token, process.env.JWT_SECRET!)
}
```

**Bcrypt Password Hashing:**
```typescript
// lib/auth/password.ts
import bcrypt from 'bcryptjs'

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}
```

**Role-Based Access Control (RBAC):**
- Implement in `lib/rules/permissions.rules.ts`
- Check user role before actions
- Protect API routes with middleware

---

### 4. Security

**HTTPS Only**
```typescript
// middleware.ts
if (process.env.NODE_ENV === 'production' && !req.secure) {
  return redirect(`https://${req.headers.host}${req.url}`)
}
```

**CORS Configuration**
```typescript
// next.config.mjs
headers: async () => [
  {
    source: '/api/:path*',
    headers: [
      { key: 'Access-Control-Allow-Origin', value: process.env.ALLOWED_ORIGIN },
      { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE' },
    ]
  }
]
```

**Rate Limiting (Prevent Spam)**
```typescript
// lib/middleware/rate-limit.ts
import rateLimit from 'express-rate-limit'

export const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // 100 requests per window
  message: 'Too many requests, please try again later'
})
```

**Input Validation/Sanitization**
- Use Zod schemas (already in architecture)
- Sanitize HTML inputs
- Validate file uploads

**SQL Injection Protection**
- ✅ Prisma handles this automatically
- Never use raw SQL strings

**XSS Protection**
```typescript
// lib/utils/sanitize.ts
import DOMPurify from 'isomorphic-dompurify'

export function sanitizeHTML(dirty: string) {
  return DOMPurify.sanitize(dirty)
}
```

**API Key Authentication (External Integrations)**
```typescript
// lib/auth/api-keys.ts
export function validateApiKey(key: string) {
  return key === process.env.API_SECRET_KEY
}
```

---

### 5. API Layer

**Next.js API Routes Structure**
```
app/api/
├── auth/
│   ├── login/route.ts
│   ├── logout/route.ts
│   └── register/route.ts
├── posts/
│   ├── route.ts           ← GET all, POST create
│   └── [id]/
│       └── route.ts       ← GET one, PUT update, DELETE
├── users/
│   └── [id]/route.ts
└── webhooks/
    └── route.ts
```

**Authentication Middleware**
```typescript
// lib/middleware/auth.ts
export async function requireAuth(req: Request) {
  const token = req.headers.get('Authorization')?.replace('Bearer ', '')
  
  if (!token) {
    throw new Error('Unauthorized')
  }
  
  const payload = verifyToken(token)
  return payload
}
```

**Error Handling**
```typescript
// lib/middleware/error-handler.ts
export function handleApiError(error: unknown) {
  if (error instanceof ZodError) {
    return { error: 'Validation failed', details: error.errors }
  }
  
  if (error instanceof PrismaClientKnownRequestError) {
    return { error: 'Database error' }
  }
  
  return { error: 'Internal server error' }
}
```

**Request Validation (Zod)**
```typescript
// Already in lib/schemas/post.schema.ts
import { z } from 'zod'

export const createPostSchema = z.object({
  title: z.string().min(5).max(200),
  description: z.string().min(10),
  roomNumber: z.string().optional()
})
```

---

### 6. File Storage

**S3 or Cloudflare R2 (Recommended)**

**Why not localStorage?**
- ❌ Limited space (5-10MB)
- ❌ Lost on browser clear
- ❌ Not shareable across devices

**S3 Implementation:**
```typescript
// lib/storage/s3-client.ts
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
})

export async function uploadImage(file: File) {
  const key = `images/${Date.now()}-${file.name}`
  
  await s3.send(new PutObjectCommand({
    Bucket: process.env.S3_BUCKET,
    Key: key,
    Body: file,
    ContentType: file.type
  }))
  
  return `https://${process.env.S3_BUCKET}.s3.amazonaws.com/${key}`
}
```

**Image Upload Validation**
```typescript
// lib/validation/file-validation.ts
export function validateImage(file: File) {
  const maxSize = 5 * 1024 * 1024 // 5MB
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  
  if (file.size > maxSize) {
    throw new Error('File too large (max 5MB)')
  }
  
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Invalid file type')
  }
  
  return true
}
```

**File Size Limits**
- Max image size: 5MB
- Max total upload: 20MB
- Compress images before upload

---

### 7. Environment Variables

**Create `.env` file:**
```env
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/cascade"

# Authentication
JWT_SECRET="your-super-secret-jwt-key-change-this"
BCRYPT_ROUNDS=10

# API
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
API_SECRET_KEY="your-api-secret-key"

# Storage
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="your-access-key"
AWS_SECRET_ACCESS_KEY="your-secret-key"
S3_BUCKET="cascade-uploads"

# App
NEXT_PUBLIC_APP_NAME="CampusHub Cascade"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"

# Email (Optional)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"

# Monitoring (Optional)
SENTRY_DSN="your-sentry-dsn"

# Redis (For caching)
REDIS_URL="redis://localhost:6379"
```

---

## 🛡️ Self-Sufficient System Features

### 1. Robust Error Handling

**Try-Catch Everywhere**
```typescript
// Every async function
async function fetchPosts() {
  try {
    const posts = await db.post.findMany()
    return posts
  } catch (error) {
    logger.error('Failed to fetch posts', error)
    return [] // Default fallback
  }
}
```

**Fallback Values**
```typescript
// Always provide defaults
const posts = await fetchPosts() ?? []
const user = await fetchUser() ?? null
```

**User-Friendly Errors**
```typescript
// Don't show technical errors to users
catch (error) {
  console.error(error) // Log for debugging
  throw new Error('Failed to load data. Please try again.') // User message
}
```

**Log But Don't Crash**
```typescript
// Use try-catch in event handlers
onClick={async () => {
  try {
    await handleAction()
  } catch (error) {
    toast.error('Action failed')
    // App continues running
  }
}}
```

---

### 2. Self-Healing

**Retry Logic**
```typescript
// lib/utils/retry.ts
export async function retryAsync<T>(
  fn: () => Promise<T>,
  retries = 3,
  delay = 1000
): Promise<T> {
  try {
    return await fn()
  } catch (error) {
    if (retries === 0) throw error
    
    await sleep(delay)
    return retryAsync(fn, retries - 1, delay * 2) // Exponential backoff
  }
}

// Usage
const data = await retryAsync(() => fetch('/api/posts'))
```

**Fallback Data (Cache)**
```typescript
// lib/cache/fallback-cache.ts
let cachedPosts: Post[] = []

export async function fetchPostsWithFallback() {
  try {
    const posts = await api.getPosts()
    cachedPosts = posts // Update cache
    return posts
  } catch (error) {
    console.warn('Using cached data')
    return cachedPosts // Return cached data if API fails
  }
}
```

**Circuit Breaker**
```typescript
// lib/circuit-breaker.ts
class CircuitBreaker {
  private failures = 0
  private isOpen = false
  
  async execute(fn: () => Promise<any>) {
    if (this.isOpen) {
      return this.fallback() // Don't even try if circuit open
    }
    
    try {
      const result = await fn()
      this.failures = 0 // Reset on success
      return result
    } catch (error) {
      this.failures++
      
      if (this.failures >= 3) {
        this.isOpen = true // Open circuit after 3 failures
        setTimeout(() => this.isOpen = false, 60000) // Close after 1 min
      }
      
      return this.fallback()
    }
  }
  
  private fallback() {
    return { mode: 'read-only', data: getCachedData() }
  }
}
```

**Auto-Reconnect (Database)**
```typescript
// lib/db.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient({
  log: ['error'],
  errorFormat: 'minimal'
})

// Auto-reconnect on connection loss
prisma.$connect().catch(async (error) => {
  console.error('DB connection failed, retrying...')
  await sleep(5000)
  await prisma.$connect()
})

export default prisma
```

---

### 3. Self-Maintenance

**Auto Cleanup (Resolved Posts)**
```typescript
// lib/cron/cleanup.ts
import cron from 'node-cron'

// Run every day at 2 AM
cron.schedule('0 2 * * *', async () => {
  const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000)
  
  await db.post.deleteMany({
    where: {
      status: 'resolved',
      resolvedAt: { lte: threeDaysAgo }
    }
  })
  
  console.log('✅ Old resolved posts cleaned up')
})
```

**Health Checks**
```typescript
// lib/health/health-check.ts
import cron from 'node-cron'

// Check every 5 minutes
cron.schedule('*/5 * * * *', async () => {
  try {
    await db.$queryRaw`SELECT 1` // Ping database
    console.log('✅ Database healthy')
  } catch (error) {
    console.error('❌ Database down, attempting reconnect...')
    await db.$connect()
  }
})
```

**Log Rotation**
```typescript
// lib/logging/logger.ts
import winston from 'winston'
import DailyRotateFile from 'winston-daily-rotate-file'

const logger = winston.createLogger({
  transports: [
    new DailyRotateFile({
      filename: 'logs/app-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxFiles: '14d', // Keep 14 days
      maxSize: '20m'   // Max 20MB per file
    })
  ]
})
```

**Database Vacuum (PostgreSQL)**
```typescript
// lib/cron/vacuum.ts
cron.schedule('0 3 * * 0', async () => { // Every Sunday at 3 AM
  await db.$executeRaw`VACUUM ANALYZE`
  console.log('✅ Database vacuumed')
})
```

**Session Cleanup**
```typescript
// lib/cron/session-cleanup.ts
cron.schedule('0 4 * * *', async () => { // Every day at 4 AM
  await db.session.deleteMany({
    where: {
      expiresAt: { lte: new Date() }
    }
  })
  
  console.log('✅ Expired sessions cleaned')
})
```

---

### 4. Self-Optimization

**Smart Caching (Redis)**
```typescript
// lib/cache/redis-cache.ts
import Redis from 'ioredis'

const redis = new Redis(process.env.REDIS_URL)

export async function getCached<T>(key: string): Promise<T | null> {
  const cached = await redis.get(key)
  return cached ? JSON.parse(cached) : null
}

export async function setCache(key: string, data: any, ttl = 3600) {
  await redis.setex(key, ttl, JSON.stringify(data))
}

// Usage
export async function getPostsWithCache() {
  const cached = await getCached<Post[]>('posts:all')
  if (cached) return cached
  
  const posts = await db.post.findMany()
  await setCache('posts:all', posts, 300) // Cache 5 minutes
  return posts
}
```

**Query Optimization (Database Indexes)**
```prisma
// prisma/schema.prisma
model Post {
  // ...
  
  @@index([authorId])      // Fast lookup by author
  @@index([status])        // Fast filtering by status
  @@index([createdAt])     // Fast sorting by date
  @@index([status, createdAt]) // Compound index
}
```

**Image Optimization**
```typescript
// lib/image/optimize.ts
import sharp from 'sharp'

export async function optimizeImage(file: Buffer) {
  return sharp(file)
    .resize(1200, 1200, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 80 })
    .toBuffer()
}
```

**Load Balancing**
- Use Vercel/Netlify (automatic)
- Or Nginx for self-hosted
- Auto-distributes traffic

**Auto-Scaling**
- Cloud platforms (Vercel, AWS) handle this
- Automatically adds servers during traffic spikes
- Scales down when idle

---

### 5. Monitoring & Alerts

**Health Dashboard**
```typescript
// app/api/health/route.ts
export async function GET() {
  const health = {
    database: await checkDatabase(),
    redis: await checkRedis(),
    storage: await checkS3(),
    memory: process.memoryUsage(),
    uptime: process.uptime()
  }
  
  return Response.json(health)
}
```

**Auto-Alerts (Email on Critical)**
```typescript
// lib/monitoring/alerts.ts
async function checkCritical() {
  const diskUsage = await getDiskUsage()
  
  if (diskUsage > 0.8) {
    await sendEmail({
      to: process.env.ADMIN_EMAIL,
      subject: '🚨 CRITICAL: Disk 80% Full',
      body: 'Immediate action required'
    })
  }
}
```

**Performance Tracking**
```typescript
// lib/monitoring/performance.ts
export async function trackQuery(query: string, duration: number) {
  if (duration > 1000) { // Slow query > 1s
    console.warn(`Slow query detected: ${query} (${duration}ms)`)
    // Auto-suggest index?
  }
}
```

**Storage Monitoring**
```typescript
// lib/monitoring/storage.ts
cron.schedule('0 */6 * * *', async () => { // Every 6 hours
  const usage = await getStorageUsage()
  
  if (usage > 0.8) {
    await cleanup() // Auto-cleanup
    console.log('✅ Storage cleaned up automatically')
  }
})
```

---

## 🛠️ Tools Needed

### Essential Tools

**Sentry (Error Logging)**
```bash
npm install @sentry/nextjs
```
- Auto-logs all errors
- Real-time alerts
- Performance monitoring
- Free tier: 5,000 errors/month

**Redis (Caching)**
```bash
npm install ioredis
```
- Fast in-memory cache
- Reduces database load
- Free: Railway, Upstash

**Cron Jobs (Scheduled Tasks)**
```bash
npm install node-cron
```
- Schedule cleanup tasks
- Health checks
- Auto-maintenance

**Docker (Auto-Restart)**
```dockerfile
# docker-compose.yml
services:
  app:
    restart: always  # Auto-restart on crash
    healthcheck:
      test: ["CMD", "curl", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3
```

**Uptime Monitoring**
- UptimeRobot (free)
- Pingdom
- StatusCake
- Pings every 5 mins, alerts if down

---

## 📦 Complete Package.json Dependencies

```json
{
  "dependencies": {
    "@prisma/client": "^5.0.0",
    "@sentry/nextjs": "^7.0.0",
    "bcryptjs": "^2.4.3",
    "ioredis": "^5.3.0",
    "jsonwebtoken": "^9.0.0",
    "node-cron": "^3.0.0",
    "sharp": "^0.32.0",
    "winston": "^3.10.0",
    "winston-daily-rotate-file": "^4.7.0",
    "zod": "^3.22.0",
    "@aws-sdk/client-s3": "^3.400.0"
  },
  "devDependencies": {
    "prisma": "^5.0.0"
  }
}
```

---

## 🚀 Implementation Timeline

### Week 1: Foundation
- ✅ Database setup (Prisma + PostgreSQL)
- ✅ Authentication (JWT + Bcrypt)
- ✅ Basic API routes

### Week 2: Security & Storage
- ✅ Security hardening (rate limiting, CORS, validation)
- ✅ S3 integration for images
- ✅ Error handling everywhere

### Week 3: Self-Healing
- ✅ Retry logic
- ✅ Circuit breakers
- ✅ Fallback caching
- ✅ Health checks

### Week 4: Self-Maintenance
- ✅ Cron jobs (cleanup, vacuum, sessions)
- ✅ Redis caching
- ✅ Log rotation
- ✅ Monitoring setup

### Week 5: Optimization & Monitoring
- ✅ Database indexes
- ✅ Image optimization
- ✅ Sentry integration
- ✅ Uptime monitoring
- ✅ Health dashboard

---

## ✅ Production Checklist

Before going live, ensure:

**Security**
- [ ] HTTPS enabled
- [ ] Environment variables secured
- [ ] Rate limiting active
- [ ] CORS configured
- [ ] Input validation on all endpoints
- [ ] SQL injection protected (Prisma)
- [ ] XSS protection enabled

**Database**
- [ ] Connection pooling configured
- [ ] Indexes on frequent queries
- [ ] Backup system in place
- [ ] Migration strategy documented

**Monitoring**
- [ ] Sentry configured
- [ ] Uptime monitoring active
- [ ] Health endpoint working
- [ ] Log rotation enabled
- [ ] Disk monitoring active

**Self-Healing**
- [ ] Retry logic implemented
- [ ] Circuit breakers in place
- [ ] Fallback caching working
- [ ] Auto-reconnect tested

**Self-Maintenance**
- [ ] Cleanup cron jobs running
- [ ] Session cleanup scheduled
- [ ] Health checks active
- [ ] Database vacuum scheduled

**Performance**
- [ ] Redis caching enabled
- [ ] Image optimization working
- [ ] Load testing passed
- [ ] Response times < 500ms

---

**For detailed architecture, see [ARCHITECTURE.md](./ARCHITECTURE.md)**

