# 🔄 Migration Guide

Complete guide for migrating from old Cascade to the refactored architecture.

---

## 📋 Overview

This guide helps you migrate from:
- **Old Cascade** (mixed architecture) → **New Cascade** (7-layer architecture)
- **Other issue trackers** → **Cascade**

**Migration time:**
- Small (< 1000 posts): 1-2 hours
- Medium (1000-10000 posts): 4-8 hours
- Large (10000+ posts): 1-2 days

---

## ⚠️ Before You Start

### Backup Everything

```bash
# 1. Export database
pg_dump $OLD_DATABASE_URL > backup-$(date +%Y%m%d).sql

# 2. Export localStorage (if using)
# Open DevTools Console:
const backup = {
  posts: localStorage.getItem('posts'),
  users: localStorage.getItem('currentUser'),
  settings: localStorage.getItem('settings')
}
console.log(JSON.stringify(backup))
# Copy and save to file

# 3. Export images
# Download all from old system

# 4. Export configuration
cp .env .env.backup
```

### Requirements

- [ ] Backup completed
- [ ] New Cascade installed
- [ ] Database ready (PostgreSQL)
- [ ] Downtime window scheduled (1-2 hours)
- [ ] Team notified

---

## 🚀 Migration Path 1: From Old Cascade

### Step 1: Data Export

**Create export script:**

```typescript
// scripts/export-old-data.ts
import fs from 'fs'

// Read from old system
const oldPosts = JSON.parse(localStorage.getItem('posts') || '[]')
const oldUsers = JSON.parse(localStorage.getItem('users') || '[]')

// Transform to new format
const exportData = {
  users: oldUsers.map(user => ({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    department: user.department,
    createdAt: user.createdAt,
    // Add password_hash later
  })),
  posts: oldPosts.map(post => ({
    id: post.id,
    title: post.title,
    description: post.description,
    status: post.status,
    priority: post.priority || 'medium',
    roomNumber: post.roomNumber,
    authorId: post.authorId,
    authorName: post.authorName,
    authorEmail: post.authorEmail,
    images: post.images || [],
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    resolvedAt: post.resolvedAt,
    resolvedBy: post.resolvedBy
  }))
}

// Save to file
fs.writeFileSync(
  'migration-data.json',
  JSON.stringify(exportData, null, 2)
)

console.log('✅ Export complete!')
console.log(`Users: ${exportData.users.length}`)
console.log(`Posts: ${exportData.posts.length}`)
```

Run export:
```bash
npm install -g ts-node
ts-node scripts/export-old-data.ts
```

### Step 2: Database Schema

**Run migrations on new system:**

```bash
# Navigate to new Cascade
cd Cascade-1

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev
```

### Step 3: Data Import

**Create import script:**

```typescript
// scripts/import-data.ts
import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function importData() {
  // Read export file
  const data = JSON.parse(
    fs.readFileSync('migration-data.json', 'utf-8')
  )
  
  // Import users
  console.log('Importing users...')
  for (const user of data.users) {
    // Generate temporary password (users must reset)
    const tempPassword = await bcrypt.hash('TempPass123!', 10)
    
    await prisma.user.upsert({
      where: { id: user.id },
      update: {},
      create: {
        ...user,
        password_hash: tempPassword,
        createdAt: new Date(user.createdAt),
        updatedAt: new Date()
      }
    })
  }
  console.log(`✅ Imported ${data.users.length} users`)
  
  // Import posts
  console.log('Importing posts...')
  for (const post of data.posts) {
    await prisma.post.upsert({
      where: { id: post.id },
      update: {},
      create: {
        ...post,
        createdAt: new Date(post.createdAt),
        updatedAt: new Date(post.updatedAt),
        resolvedAt: post.resolvedAt ? new Date(post.resolvedAt) : null
      }
    })
  }
  console.log(`✅ Imported ${data.posts.length} posts`)
  
  console.log('🎉 Migration complete!')
}

importData()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

Run import:
```bash
npm install bcryptjs @types/bcryptjs
ts-node scripts/import-data.ts
```

### Step 4: Image Migration

**Move images to S3/R2:**

```typescript
// scripts/migrate-images.ts
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'
import fs from 'fs'
import path from 'path'

const s3 = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
  }
})

async function migrateImages() {
  const oldImagesDir = './old-cascade/public/uploads'
  const files = fs.readdirSync(oldImagesDir)
  
  for (const file of files) {
    const filePath = path.join(oldImagesDir, file)
    const fileContent = fs.readFileSync(filePath)
    
    await s3.send(new PutObjectCommand({
      Bucket: process.env.S3_BUCKET,
      Key: `migrated/${file}`,
      Body: fileContent,
      ContentType: getContentType(file)
    }))
    
    console.log(`✅ Migrated: ${file}`)
  }
  
  console.log('🎉 Image migration complete!')
}

function getContentType(filename: string): string {
  const ext = path.extname(filename).toLowerCase()
  const types: Record<string, string> = {
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.webp': 'image/webp'
  }
  return types[ext] || 'application/octet-stream'
}

migrateImages().catch(console.error)
```

Run migration:
```bash
npm install @aws-sdk/client-s3
ts-node scripts/migrate-images.ts
```

### Step 5: Update Image URLs

**Update post records with new S3 URLs:**

```typescript
// scripts/update-image-urls.ts
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function updateUrls() {
  const posts = await prisma.post.findMany({
    where: {
      images: { isEmpty: false }
    }
  })
  
  for (const post of posts) {
    const newImages = post.images.map(oldUrl => {
      const filename = oldUrl.split('/').pop()
      return `https://${process.env.S3_BUCKET}.s3.amazonaws.com/migrated/${filename}`
    })
    
    await prisma.post.update({
      where: { id: post.id },
      data: { images: newImages }
    })
  }
  
  console.log(`✅ Updated ${posts.length} posts`)
}

updateUrls()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
```

### Step 6: Verify Migration

**Run verification:**

```bash
# Check user count
npx prisma studio
# Navigate to User table, verify count

# Check post count
# Navigate to Post table, verify count

# Test login
npm run dev
# Try logging in with test user

# Check images
# Open a post with images, verify they load
```

### Step 7: User Communication

**Send email to all users:**

```
Subject: Cascade has been upgraded!

Hi [Name],

We've upgraded Cascade to a new version with better performance and features.

**What you need to do:**
1. Visit https://cascade.yourdomain.com
2. Click "Forgot Password"
3. Reset your password
4. Log in with new password

**What's new:**
- Faster performance
- Better UI
- New features
- Improved security

Questions? Reply to this email.

Thanks,
Cascade Team
```

### Step 8: Cleanup

**After successful migration:**

```bash
# Keep backups for 30 days
mv migration-data.json backups/
mv backup-*.sql backups/

# Update DNS (if new domain)
# Point cascade.yourdomain.com to new server

# Monitor for issues
# Check logs, error tracking, user feedback
```

---

## 🚀 Migration Path 2: From Other Systems

### From Jira/Linear/GitHub Issues

**Step 1: Export from source**

Each system has export feature:
- **Jira:** Settings → System → Import/Export
- **Linear:** Settings → Workspace → Export
- **GitHub:** Use GitHub API

**Step 2: Transform data**

```typescript
// scripts/transform-jira.ts
import fs from 'fs'

// Read Jira export
const jiraData = JSON.parse(fs.readFileSync('jira-export.json', 'utf-8'))

// Transform to Cascade format
const cascadeData = {
  users: jiraData.users.map(u => ({
    id: u.id,
    email: u.email,
    name: u.displayName,
    role: mapRole(u.role),  // Map Jira roles to student/hod/department
    createdAt: u.created
  })),
  posts: jiraData.issues.map(i => ({
    id: parseInt(i.key.split('-')[1]),
    title: i.fields.summary,
    description: i.fields.description,
    status: mapStatus(i.fields.status.name),  // Map to posted/working/resolved
    priority: mapPriority(i.fields.priority.name),
    authorId: i.fields.reporter.id,
    authorName: i.fields.reporter.displayName,
    authorEmail: i.fields.reporter.email,
    createdAt: i.fields.created,
    updatedAt: i.fields.updated
  }))
}

fs.writeFileSync(
  'cascade-import.json',
  JSON.stringify(cascadeData, null, 2)
)

function mapRole(jiraRole: string): string {
  const map: Record<string, string> = {
    'admin': 'hod',
    'developer': 'department',
    'user': 'student'
  }
  return map[jiraRole.toLowerCase()] || 'student'
}

function mapStatus(jiraStatus: string): string {
  const map: Record<string, string> = {
    'open': 'posted',
    'in progress': 'working',
    'done': 'resolved',
    'closed': 'resolved'
  }
  return map[jiraStatus.toLowerCase()] || 'posted'
}

function mapPriority(jiraPriority: string): string {
  return jiraPriority.toLowerCase()
}
```

**Step 3: Import into Cascade**

Use same import script from Path 1, Step 3.

---

## 📊 Migration Checklist

### Pre-Migration
- [ ] Full backup completed
- [ ] New system installed and tested
- [ ] Migration scripts prepared
- [ ] Downtime window scheduled
- [ ] Team notified
- [ ] Rollback plan ready

### During Migration
- [ ] Stop old system (prevent new data)
- [ ] Export all data
- [ ] Transform data format
- [ ] Import into new database
- [ ] Migrate images to S3/R2
- [ ] Update image URLs
- [ ] Verify data integrity
- [ ] Test core features

### Post-Migration
- [ ] All users can log in
- [ ] All posts visible
- [ ] Images loading correctly
- [ ] Create/update/delete works
- [ ] Statistics are accurate
- [ ] No errors in logs
- [ ] Sent user communication
- [ ] Monitored for 24 hours
- [ ] Backup kept for 30 days
- [ ] Old system decommissioned

---

## 🐛 Common Migration Issues

### Issue: User passwords not working

**Cause:** Passwords hashed differently

**Solution:**
```typescript
// Force password reset for all users
await prisma.user.updateMany({
  data: {
    password_hash: await bcrypt.hash('TempPass123!', 10)
  }
})

// Send password reset emails
```

### Issue: Image URLs broken

**Cause:** Incorrect S3 URL format

**Solution:**
```typescript
// Check S3 bucket permissions
// Verify CORS configuration
// Test image URL manually
curl https://your-bucket.s3.amazonaws.com/image.jpg
```

### Issue: Data types mismatch

**Cause:** Old system used different types

**Solution:**
```typescript
// Transform data types in import script
createdAt: new Date(post.createdAt)  // Convert string to Date
status: post.status as IssueStatus   // Type assertion
```

### Issue: Duplicate IDs

**Cause:** ID collision between old/new data

**Solution:**
```typescript
// Generate new IDs
id: parseInt(`${Date.now()}${index}`)

// Or use UUIDs
id: uuidv4()
```

---

## 🔄 Rollback Plan

**If migration fails:**

1. **Stop new system**
```bash
# Stop application
pm2 stop cascade
# or
docker-compose down
```

2. **Restore database**
```bash
# Drop new database
dropdb cascade_new

# Create database
createdb cascade_new

# Restore from backup
psql cascade_new < backup-20250115.sql
```

3. **Restart old system**
```bash
cd old-cascade
npm start
```

4. **Update DNS** (if changed)
```bash
# Point back to old server
```

5. **Notify users**
```
"We encountered issues during the upgrade.
The system has been restored to the previous version.
We'll try again after fixing the issues."
```

---

## 📞 Need Help?

- **Stuck on migration?** Open a [GitHub Discussion](https://github.com/your-org/cascade/discussions)
- **Found a bug?** Create an [Issue](https://github.com/your-org/cascade/issues)
- **Need custom migration?** Email: support@cascade-app.com

---

**Good luck with your migration! 🚀**

