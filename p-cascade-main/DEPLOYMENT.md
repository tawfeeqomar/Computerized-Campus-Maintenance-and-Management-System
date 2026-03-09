# 🚀 Deployment Guide

Complete guide to deploying Cascade to production on various platforms.

---

## 📋 Pre-Deployment Checklist

Before deploying, ensure you have:

### Code Ready
- [ ] All tests passing
- [ ] No console errors
- [ ] No linter errors
- [ ] Build succeeds locally (`npm run build`)
- [ ] Environment variables configured
- [ ] Dependencies up to date
- [ ] Security audit passed (`npm audit`)

### Database Ready
- [ ] Database created (PostgreSQL/MongoDB)
- [ ] Migrations run
- [ ] Seed data loaded (if needed)
- [ ] Backup strategy in place
- [ ] Connection string secured

### Services Ready
- [ ] S3/R2 bucket created for images
- [ ] Redis instance provisioned (for caching)
- [ ] Email service configured (SendGrid/Resend)
- [ ] Monitoring set up (Sentry)

### Security Ready
- [ ] JWT secret generated (strong, random)
- [ ] API keys generated
- [ ] CORS origins configured
- [ ] Rate limiting enabled
- [ ] HTTPS enforced
- [ ] Sensitive data encrypted

---

## 🌐 Platform-Specific Guides

### Option 1: Vercel (Recommended - Easiest)

**Best for:** Quick deployment, auto-scaling, zero config

#### Step 1: Install Vercel CLI
```bash
npm install -g vercel
```

#### Step 2: Login
```bash
vercel login
```

#### Step 3: Deploy
```bash
# From your Cascade-1 directory
vercel

# Follow prompts:
# - Set up and deploy? Yes
# - Which scope? Your account
# - Link to existing project? No
# - Project name? cascade
# - Directory? ./
# - Override settings? No
```

#### Step 4: Set Environment Variables
```bash
# In Vercel dashboard or CLI
vercel env add DATABASE_URL
vercel env add JWT_SECRET
vercel env add AWS_ACCESS_KEY_ID
vercel env add AWS_SECRET_ACCESS_KEY
vercel env add S3_BUCKET
vercel env add REDIS_URL
vercel env add SENTRY_DSN
```

#### Step 5: Deploy to Production
```bash
vercel --prod
```

**Your app will be live at:** `https://cascade.vercel.app`

#### Custom Domain
```bash
vercel domains add yourdomain.com
# Follow DNS instructions
```

#### Automatic Deployments
- Connect GitHub repo in Vercel dashboard
- Every push to `main` auto-deploys
- Preview deployments for PRs

---

### Option 2: Railway

**Best for:** Database + app in one place, good free tier

#### Step 1: Create Account
- Go to [railway.app](https://railway.app)
- Sign up with GitHub

#### Step 2: Create New Project
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login
railway login

# Initialize
railway init

# Link to project
railway link
```

#### Step 3: Add Database
```bash
# From Railway dashboard:
# - Click "New"
# - Select "PostgreSQL"
# - Note connection string
```

#### Step 4: Configure Environment
```bash
# Add variables in Railway dashboard or:
railway variables set DATABASE_URL="postgresql://..."
railway variables set JWT_SECRET="your-secret"
railway variables set NODE_ENV="production"
```

#### Step 5: Deploy
```bash
railway up
```

**Your app will be live at:** `https://cascade.up.railway.app`

---

### Option 3: Docker + Any Cloud (AWS, GCP, Azure)

**Best for:** Full control, self-hosted, enterprise

#### Step 1: Create Dockerfile

**File:** `Dockerfile`
```dockerfile
# Build stage
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
COPY tsconfig.json ./

# Install dependencies
RUN npm ci

# Copy source
COPY . .

# Build
RUN npm run build

# Production stage
FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install production dependencies only
RUN npm ci --production

# Copy built app
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.mjs ./

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node healthcheck.js || exit 1

# Start app
CMD ["npm", "start"]
```

#### Step 2: Create Docker Compose

**File:** `docker-compose.yml`
```yaml
version: '3.8'

services:
  # Database
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: cascade
      POSTGRES_USER: cascade
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    restart: always
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U cascade"]
      interval: 10s
      timeout: 5s
      retries: 5

  # Redis
  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data
    restart: always
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5

  # App
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgresql://cascade:${DB_PASSWORD}@postgres:5432/cascade
      REDIS_URL: redis://redis:6379
      JWT_SECRET: ${JWT_SECRET}
      NODE_ENV: production
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    restart: always
    healthcheck:
      test: ["CMD", "curl", "-f", "http://localhost:3000/api/health"]
      interval: 30s
      timeout: 10s
      retries: 3

  # Nginx (optional - for SSL/reverse proxy)
  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: always

volumes:
  postgres_data:
  redis_data:
```

#### Step 3: Build and Run
```bash
# Build
docker-compose build

# Run
docker-compose up -d

# View logs
docker-compose logs -f app

# Stop
docker-compose down
```

#### Step 4: Deploy to Cloud

**AWS (ECS/Fargate):**
```bash
# Push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin YOUR_ECR_URL
docker tag cascade:latest YOUR_ECR_URL/cascade:latest
docker push YOUR_ECR_URL/cascade:latest

# Deploy to ECS (via AWS console or CLI)
```

**Google Cloud Run:**
```bash
# Build and deploy
gcloud builds submit --tag gcr.io/PROJECT_ID/cascade
gcloud run deploy cascade --image gcr.io/PROJECT_ID/cascade --platform managed
```

**Azure Container Instances:**
```bash
# Create container
az container create \
  --resource-group myResourceGroup \
  --name cascade \
  --image yourregistry.azurecr.io/cascade:latest \
  --dns-name-label cascade \
  --ports 3000
```

---

### Option 4: Netlify

**Best for:** Serverless, edge functions

#### Step 1: Install Netlify CLI
```bash
npm install -g netlify-cli
```

#### Step 2: Login
```bash
netlify login
```

#### Step 3: Configure

**File:** `netlify.toml`
```toml
[build]
  command = "npm run build"
  publish = ".next"

[build.environment]
  NODE_VERSION = "18"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[functions]
  directory = "netlify/functions"
```

#### Step 4: Deploy
```bash
netlify deploy --prod
```

---

### Option 5: DigitalOcean App Platform

**Best for:** Simple apps, good pricing

#### Step 1: Create App
- Go to DigitalOcean dashboard
- Click "Create" → "Apps"
- Connect GitHub repo

#### Step 2: Configure
- Source: Your GitHub repo
- Branch: main
- Build Command: `npm run build`
- Run Command: `npm start`

#### Step 3: Add Database
- In app dashboard, click "Add Component"
- Select "PostgreSQL" or "MongoDB"
- Link to app

#### Step 4: Set Environment Variables
- Add all environment variables in dashboard

#### Step 5: Deploy
- Click "Deploy"
- App will be live at `https://cascade-xxx.ondigitalocean.app`

---

## 🗄️ Database Setup

### PostgreSQL (Recommended)

#### Option A: Supabase (Free Tier)
```bash
# Create project at supabase.com
# Get connection string from dashboard

# Set in environment
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres"
```

#### Option B: Neon (Free Tier)
```bash
# Create project at neon.tech
# Get connection string

DATABASE_URL="postgresql://[USER]:[PASSWORD]@[HOST]/[DATABASE]?sslmode=require"
```

#### Option C: Railway
```bash
# Add PostgreSQL in Railway dashboard
# Get connection string automatically
```

#### Run Migrations
```bash
# Install Prisma CLI
npm install -g prisma

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Seed data (if needed)
npx prisma db seed
```

---

### MongoDB

#### Option A: MongoDB Atlas (Free Tier)
```bash
# Create cluster at mongodb.com/cloud/atlas
# Get connection string

DATABASE_URL="mongodb+srv://[USER]:[PASSWORD]@cluster0.xxxxx.mongodb.net/cascade?retryWrites=true&w=majority"
```

#### Option B: Railway
```bash
# Add MongoDB in Railway dashboard
```

---

## 📦 File Storage Setup

### Option A: AWS S3

#### Step 1: Create Bucket
```bash
aws s3 mb s3://cascade-uploads
```

#### Step 2: Set CORS
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "PUT", "POST", "DELETE"],
    "AllowedOrigins": ["https://yourdomain.com"],
    "ExposeHeaders": []
  }
]
```

#### Step 3: Create IAM User
```bash
# Create user with S3 access
# Get Access Key ID and Secret Access Key
```

#### Step 4: Set Environment Variables
```bash
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="YOUR_KEY"
AWS_SECRET_ACCESS_KEY="YOUR_SECRET"
S3_BUCKET="cascade-uploads"
```

---

### Option B: Cloudflare R2 (Cheaper)

#### Step 1: Create R2 Bucket
```bash
# From Cloudflare dashboard
# - Go to R2
# - Create bucket "cascade-uploads"
```

#### Step 2: Create API Token
```bash
# Generate R2 API token
# Get Access Key ID and Secret
```

#### Step 3: Configure (S3-compatible)
```bash
AWS_REGION="auto"
AWS_ACCESS_KEY_ID="YOUR_R2_KEY"
AWS_SECRET_ACCESS_KEY="YOUR_R2_SECRET"
S3_BUCKET="cascade-uploads"
AWS_ENDPOINT="https://[ACCOUNT_ID].r2.cloudflarestorage.com"
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions

**File:** `.github/workflows/deploy.yml`
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - run: npm ci
      - run: npm test
      - run: npm run lint
      - run: npm run build

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          vercel-args: '--prod'
```

### GitLab CI/CD

**File:** `.gitlab-ci.yml`
```yaml
stages:
  - test
  - build
  - deploy

test:
  stage: test
  script:
    - npm ci
    - npm test
    - npm run lint

build:
  stage: build
  script:
    - npm run build
  artifacts:
    paths:
      - .next/

deploy:
  stage: deploy
  script:
    - npm install -g vercel
    - vercel --prod --token=$VERCEL_TOKEN
  only:
    - main
```

---

## 🔒 Environment Variables

### Required Variables

```env
# Database
DATABASE_URL="postgresql://..."

# Authentication
JWT_SECRET="your-super-secret-jwt-key"

# Storage
AWS_REGION="us-east-1"
AWS_ACCESS_KEY_ID="..."
AWS_SECRET_ACCESS_KEY="..."
S3_BUCKET="cascade-uploads"

# App
NEXT_PUBLIC_API_URL="https://yourdomain.com/api"
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
NODE_ENV="production"

# Optional
REDIS_URL="redis://..."
SENTRY_DSN="https://..."
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="..."
SMTP_PASS="..."
```

### How to Set

**Vercel:**
```bash
vercel env add VARIABLE_NAME
```

**Railway:**
```bash
railway variables set VARIABLE_NAME="value"
```

**Docker:**
```bash
# In .env file
DATABASE_URL=...

# Then:
docker-compose up -d
```

---

## 🌍 Domain Configuration

### Add Custom Domain

#### Vercel
```bash
vercel domains add yourdomain.com
```

#### DNS Configuration
```
Type: A
Name: @
Value: 76.76.21.21 (Vercel IP)

Type: CNAME
Name: www
Value: cname.vercel-dns.com
```

### SSL Certificate
- Most platforms (Vercel, Railway, Netlify) auto-provision SSL
- For custom servers, use Let's Encrypt:

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal (cron)
sudo certbot renew --dry-run
```

---

## 📊 Monitoring Setup

### Sentry (Error Tracking)

#### Step 1: Create Sentry Project
- Go to sentry.io
- Create new project (Next.js)
- Get DSN

#### Step 2: Install
```bash
npm install @sentry/nextjs
npx @sentry/wizard -i nextjs
```

#### Step 3: Configure
```bash
# Add to environment
SENTRY_DSN="https://xxx@xxx.ingest.sentry.io/xxx"
```

---

### Uptime Monitoring

#### UptimeRobot (Free)
- Add new monitor at uptimerobot.com
- Type: HTTP(s)
- URL: https://yourdomain.com/api/health
- Interval: 5 minutes
- Alert: Email when down

---

## 🔧 Post-Deployment Tasks

### 1. Smoke Tests
```bash
# Test health endpoint
curl https://yourdomain.com/api/health

# Test login
curl -X POST https://yourdomain.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@test.com","password":"test"}'

# Test posts
curl https://yourdomain.com/api/posts \
  -H "Authorization: Bearer TOKEN"
```

### 2. Set Up Backups

**Database (PostgreSQL):**
```bash
# Daily backup script
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql

# Upload to S3
aws s3 cp backup-$(date +%Y%m%d).sql s3://cascade-backups/
```

**Automate with Cron:**
```bash
0 2 * * * /path/to/backup-script.sh
```

### 3. Configure Analytics

**Google Analytics:**
```typescript
// app/layout.tsx
import Script from 'next/script'

<Script src="https://www.googletagmanager.com/gtag/js?id=GA_ID" />
<Script id="google-analytics">
  {`
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'GA_ID');
  `}
</Script>
```

### 4. Set Up Logs

**Vercel:**
- Logs available in dashboard
- Install Vercel CLI for streaming: `vercel logs`

**Docker:**
```bash
# View logs
docker-compose logs -f app

# Log to file
docker-compose logs -f app > app.log
```

---

## 🚨 Troubleshooting Deployment

### Build Fails

**Error:** `Cannot find module...`
```bash
# Solution: Clear cache and rebuild
rm -rf .next node_modules
npm ci
npm run build
```

**Error:** `TypeScript errors`
```bash
# Solution: Fix type errors or temporarily:
npm run build -- --no-type-check
```

### Database Connection Fails

**Error:** `Connection timeout`
```bash
# Check:
# 1. DATABASE_URL is correct
# 2. Database is running
# 3. Firewall allows connections
# 4. SSL mode configured (add ?sslmode=require)
```

### Images Not Loading

**Error:** `S3 403 Forbidden`
```bash
# Check:
# 1. CORS configured on bucket
# 2. IAM user has S3 access
# 3. Bucket policy allows public read
```

### App Crashes on Startup

```bash
# Check logs
vercel logs  # or
docker logs cascade_app

# Common issues:
# 1. Missing environment variables
# 2. Database not migrated
# 3. Port already in use
```

---

## 📈 Scaling

### Horizontal Scaling (More Servers)

**Vercel/Netlify:** Automatic

**Docker:**
```bash
# Scale to 3 instances
docker-compose up -d --scale app=3

# Add load balancer (Nginx)
```

### Vertical Scaling (Bigger Server)

**Railway:**
- Upgrade plan in dashboard

**DigitalOcean:**
- Resize droplet in dashboard

**AWS:**
```bash
# Update instance type
aws ecs update-service --cluster cascade --service app --task-definition cascade:2
```

### Database Scaling

**Connection Pooling:**
```typescript
// prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  connectionLimit = 10
}
```

**Read Replicas:**
- Add in database dashboard
- Configure separate connection strings for reads

---

## ✅ Production Checklist

Before marking deployment complete:

### Performance
- [ ] Lighthouse score > 90
- [ ] First Contentful Paint < 1.5s
- [ ] Time to Interactive < 3s
- [ ] Images optimized
- [ ] Caching enabled

### Security
- [ ] HTTPS enforced
- [ ] Security headers set
- [ ] CORS configured
- [ ] Rate limiting active
- [ ] API keys secured
- [ ] Database encrypted

### Monitoring
- [ ] Sentry configured
- [ ] Uptime monitoring active
- [ ] Log aggregation set up
- [ ] Alerts configured
- [ ] Health checks working

### Backups
- [ ] Database backups automated
- [ ] Backup restore tested
- [ ] File storage backed up
- [ ] Recovery plan documented

### Documentation
- [ ] API docs published
- [ ] Environment variables documented
- [ ] Runbooks created
- [ ] Team onboarded

---

**Your app is now live! 🎉**

For issues, see [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

