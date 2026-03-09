# 🔧 Troubleshooting Guide

Common problems and solutions for Cascade. Find quick fixes for errors, bugs, and issues.

---

## 📋 Quick Diagnostic

### Is something broken? Start here:

**Problem:** Something not working?
1. Check browser console for errors
2. Check terminal for server errors
3. Check environment variables are set
4. Check database connection
5. Clear cache and rebuild

**Quick Fixes:**
```bash
# Clear everything and rebuild
rm -rf .next node_modules
npm ci
npm run build
npm run dev

# Reset database
npx prisma migrate reset
npx prisma generate

# Clear browser storage
# Open DevTools → Application → Clear Storage
```

---

## 🚨 Common Errors

### Build Errors

#### Error: `Cannot find module '@/...'`

**Cause:** Path alias not configured

**Solution:**
```bash
# Check tsconfig.json has:
{
  "compilerOptions": {
    "paths": {
      "@/*": ["./*"]
    }
  }
}

# Restart TypeScript server
# VSCode: Cmd+Shift+P → "TypeScript: Restart TS Server"
```

---

#### Error: `Module not found: Can't resolve 'xyz'`

**Cause:** Missing dependency

**Solution:**
```bash
# Install missing package
npm install xyz

# If still failing, clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

---

#### Error: `Type error: Property 'x' does not exist`

**Cause:** TypeScript type mismatch

**Solution:**
```typescript
// Option 1: Fix the type
interface MyType {
  x: string  // Add missing property
}

// Option 2: Make it optional
interface MyType {
  x?: string
}

// Option 3: Type assertion (use sparingly)
const obj = data as MyType

// Check all types are imported correctly
```

---

### Runtime Errors

#### Error: `Hydration failed`

**Cause:** Server and client HTML mismatch

**Common causes:**
1. Using browser-only APIs in SSR
2. Random data (Math.random, Date.now) without proper handling
3. Third-party libraries not compatible with SSR

**Solution:**
```typescript
// Use dynamic import with ssr: false
import dynamic from 'next/dynamic'

const ClientOnlyComponent = dynamic(
  () => import('./ClientComponent'),
  { ssr: false }
)

// Or use useEffect for client-only code
useEffect(() => {
  // This only runs on client
  const data = localStorage.getItem('key')
}, [])

// Check for window before using
if (typeof window !== 'undefined') {
  // Browser-only code
}
```

---

#### Error: `localStorage is not defined`

**Cause:** Trying to use localStorage in server-side code

**Solution:**
```typescript
// Method 1: Check for window
if (typeof window !== 'undefined') {
  localStorage.setItem('key', 'value')
}

// Method 2: Use dynamic import
import dynamic from 'next/dynamic'

const ComponentUsingStorage = dynamic(
  () => import('./Component'),
  { ssr: false }
)

// Method 3: Use useEffect
useEffect(() => {
  const stored = localStorage.getItem('key')
  setData(stored)
}, [])
```

---

#### Error: `Maximum update depth exceeded`

**Cause:** Infinite render loop

**Common causes:**
1. Setting state in render without condition
2. Missing dependencies in useEffect
3. Object/array creation in render causing re-renders

**Solution:**
```typescript
// ❌ BAD: Causes infinite loop
function Component() {
  const [count, setCount] = useState(0)
  setCount(count + 1)  // This runs every render!
  return <div>{count}</div>
}

// ✅ GOOD: Use useEffect
function Component() {
  const [count, setCount] = useState(0)
  
  useEffect(() => {
    setCount(count + 1)  // Runs once
  }, [])  // Empty deps = run once
  
  return <div>{count}</div>
}

// ❌ BAD: New object every render
function Component() {
  return <Child options={{ key: 'value' }} />
}

// ✅ GOOD: Memoize object
function Component() {
  const options = useMemo(() => ({ key: 'value' }), [])
  return <Child options={options} />
}
```

---

### Database Errors

#### Error: `Can't reach database server`

**Cause:** Database not running or wrong connection string

**Solution:**
```bash
# Check DATABASE_URL is correct
echo $DATABASE_URL

# For PostgreSQL, check format:
# postgresql://USER:PASSWORD@HOST:PORT/DATABASE

# Check database is running
# PostgreSQL:
pg_isready -h localhost -p 5432

# If using Docker:
docker ps  # Check postgres container is running
docker-compose up -d postgres

# Test connection:
psql $DATABASE_URL -c "SELECT 1"
```

---

#### Error: `Prisma schema is not in sync`

**Cause:** Database schema doesn't match Prisma schema

**Solution:**
```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# If in development:
npx prisma migrate dev

# Reset database (⚠️ DELETES ALL DATA):
npx prisma migrate reset
```

---

#### Error: `Unique constraint violation`

**Cause:** Trying to insert duplicate unique value

**Solution:**
```typescript
// Check for existing record first
const existing = await db.user.findUnique({
  where: { email: 'user@email.com' }
})

if (existing) {
  throw new Error('Email already exists')
}

// Or use upsert
await db.user.upsert({
  where: { email: 'user@email.com' },
  update: { name: 'New Name' },
  create: { email: 'user@email.com', name: 'Name' }
})
```

---

### Authentication Errors

#### Error: `Invalid token` or `Token expired`

**Cause:** JWT token is invalid or expired

**Solution:**
```typescript
// Check token expiry
const decoded = jwt.decode(token)
console.log('Token expires:', new Date(decoded.exp * 1000))

// Implement token refresh
async function refreshToken(oldToken) {
  const response = await fetch('/api/auth/refresh', {
    headers: { Authorization: `Bearer ${oldToken}` }
  })
  const { token } = await response.json()
  return token
}

// Auto-refresh before expiry
useEffect(() => {
  const token = localStorage.getItem('token')
  const decoded = jwt.decode(token)
  const expiresIn = decoded.exp * 1000 - Date.now()
  
  const timeout = setTimeout(() => {
    refreshToken(token).then(newToken => {
      localStorage.setItem('token', newToken)
    })
  }, expiresIn - 60000) // Refresh 1 min before expiry
  
  return () => clearTimeout(timeout)
}, [])
```

---

#### Error: `Unauthorized` or `403 Forbidden`

**Cause:** Missing or invalid authentication

**Solution:**
```typescript
// Check token is being sent
const response = await fetch('/api/posts', {
  headers: {
    'Authorization': `Bearer ${token}`  // Make sure this is present
  }
})

// Check token format
console.log('Token:', token)  // Should be: "eyJhbGciOiJIUzI1..."

// Check permissions
const user = getCurrentUser()
console.log('User role:', user.role)
console.log('Required permission:', 'post:create')

// Debug permission check
import { canPerform } from '@/lib/rules/permissions.rules'
console.log('Can perform:', canPerform(user, 'post:create'))
```

---

### API Errors

#### Error: `Network request failed` or `Failed to fetch`

**Cause:** Can't connect to API

**Solution:**
```bash
# Check API is running
curl http://localhost:3000/api/health

# Check CORS if calling from different origin
# In next.config.mjs:
async headers() {
  return [
    {
      source: '/api/:path*',
      headers: [
        { key: 'Access-Control-Allow-Origin', value: '*' },
        { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE' }
      ]
    }
  ]
}

# Check network tab in DevTools for actual error
```

---

#### Error: `Rate limit exceeded`

**Cause:** Too many requests

**Solution:**
```typescript
// Implement exponential backoff
async function fetchWithRetry(url, options, retries = 3, delay = 1000) {
  try {
    const response = await fetch(url, options)
    
    if (response.status === 429) {  // Rate limited
      if (retries > 0) {
        await sleep(delay)
        return fetchWithRetry(url, options, retries - 1, delay * 2)
      }
    }
    
    return response
  } catch (error) {
    if (retries > 0) {
      await sleep(delay)
      return fetchWithRetry(url, options, retries - 1, delay * 2)
    }
    throw error
  }
}

// Debounce frequent requests
const debouncedSearch = useMemo(
  () => debounce((query) => {
    searchAPI(query)
  }, 500),
  []
)
```

---

### Storage Errors

#### Error: `QuotaExceededError` (localStorage full)

**Cause:** localStorage limit reached (usually 5-10MB)

**Solution:**
```typescript
// Check current usage
function getStorageSize() {
  let total = 0
  for (let key in localStorage) {
    if (localStorage.hasOwnProperty(key)) {
      total += localStorage[key].length + key.length
    }
  }
  return (total / 1024 / 1024).toFixed(2) + ' MB'
}

console.log('Storage used:', getStorageSize())

// Compress data before storing
import pako from 'pako'

function compressData(data) {
  const json = JSON.stringify(data)
  const compressed = pako.deflate(json, { to: 'string' })
  return btoa(compressed)
}

function decompressData(compressed) {
  const decoded = atob(compressed)
  const decompressed = pako.inflate(decoded, { to: 'string' })
  return JSON.parse(decompressed)
}

// Clear old data
function clearOldResolvedPosts() {
  const posts = JSON.parse(localStorage.getItem('posts') || '[]')
  const threeDaysAgo = Date.now() - 3 * 24 * 60 * 60 * 1000
  
  const filtered = posts.filter(post => {
    if (post.status === 'resolved') {
      return new Date(post.resolvedAt).getTime() > threeDaysAgo
    }
    return true
  })
  
  localStorage.setItem('posts', JSON.stringify(filtered))
}
```

---

#### Error: `Failed to upload image`

**Cause:** Image too large or S3 error

**Solution:**
```typescript
// Compress image before upload
async function compressImage(file, maxSizeMB = 5) {
  if (file.size / 1024 / 1024 > maxSizeMB) {
    // Use browser-image-compression or sharp
    const options = {
      maxSizeMB,
      maxWidthOrHeight: 1920,
      useWebWorker: true
    }
    
    const compressed = await imageCompression(file, options)
    return compressed
  }
  return file
}

// Validate before upload
function validateImage(file) {
  const maxSize = 5 * 1024 * 1024  // 5MB
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp']
  
  if (file.size > maxSize) {
    throw new Error('Image too large (max 5MB)')
  }
  
  if (!allowedTypes.includes(file.type)) {
    throw new Error('Invalid image type')
  }
  
  return true
}

// Check S3 credentials
console.log('S3 Config:', {
  region: process.env.AWS_REGION,
  bucket: process.env.S3_BUCKET,
  hasAccessKey: !!process.env.AWS_ACCESS_KEY_ID,
  hasSecretKey: !!process.env.AWS_SECRET_ACCESS_KEY
})
```

---

## 🎨 UI Issues

### Styling Problems

#### Issue: Tailwind classes not working

**Solution:**
```bash
# Check tailwind.config.ts has correct content paths
content: [
  './app/**/*.{js,ts,jsx,tsx,mdx}',
  './components/**/*.{js,ts,jsx,tsx,mdx}',
],

# Rebuild Tailwind
npm run dev  # Stop and restart

# Check class name is correct (no typos)
# Check class isn't being overridden (use DevTools)

# Clear Next.js cache
rm -rf .next
```

---

#### Issue: CSS not updating

**Solution:**
```bash
# Hard refresh browser
# Chrome/Firefox: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)

# Clear Next.js cache
rm -rf .next

# Check for CSS modules conflicts
# Ensure global styles in globals.css
# Component styles use Tailwind
```

---

#### Issue: Components overlapping / z-index issues

**Solution:**
```typescript
// Use z-index helper
// lib/z-index.ts
export const zIndex = {
  dropdown: 1000,
  sticky: 1020,
  fixed: 1030,
  modalBackdrop: 1040,
  modal: 1050,
  popover: 1060,
  tooltip: 1070
}

// Usage
<div className="fixed" style={{ zIndex: zIndex.modal }}>
  Modal content
</div>
```

---

### Performance Issues

#### Issue: Slow page load

**Solution:**
```typescript
// 1. Check for unnecessary re-renders
// Install React DevTools Profiler

// 2. Memoize expensive calculations
const stats = useMemo(() => 
  calculateStatistics(posts),
  [posts]
)

// 3. Use React.memo for components
export const PostCard = React.memo(({ post }) => {
  // ...
})

// 4. Lazy load components
const HeavyComponent = lazy(() => import('./HeavyComponent'))

// 5. Optimize images
<Image
  src="/image.jpg"
  width={800}
  height={600}
  loading="lazy"
  placeholder="blur"
/>

// 6. Check bundle size
npm run build
# Look for large chunks

// 7. Implement code splitting
// Use dynamic imports for routes
```

---

#### Issue: Memory leak

**Solution:**
```typescript
// Clean up subscriptions in useEffect
useEffect(() => {
  const subscription = observable.subscribe()
  
  return () => {
    subscription.unsubscribe()  // Cleanup
  }
}, [])

// Clean up timers
useEffect(() => {
  const timer = setInterval(() => {}, 1000)
  
  return () => {
    clearInterval(timer)  // Cleanup
  }
}, [])

// Clean up event listeners
useEffect(() => {
  const handler = () => {}
  window.addEventListener('resize', handler)
  
  return () => {
    window.removeEventListener('resize', handler)  // Cleanup
  }
}, [])
```

---

## 🔍 Debugging Tips

### Browser DevTools

#### Console Tab
```javascript
// Log everything for debugging
console.log('User:', user)
console.log('Posts:', posts)
console.log('Can delete:', canDelete)

// Use console.table for arrays
console.table(posts)

// Use console.group for organization
console.group('Authentication')
console.log('User:', user)
console.log('Token:', token)
console.groupEnd()

// Use debugger statement
function myFunction() {
  debugger;  // Execution will pause here
  // ...
}
```

#### Network Tab
- Check API requests
- Look for failed requests (red)
- Check request/response headers
- Check request payload
- Check response data

#### React DevTools
- Install React DevTools extension
- Inspect component props and state
- Check component hierarchy
- Use Profiler to find performance issues

---

### VS Code Debugging

**File:** `.vscode/launch.json`
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js: debug server-side",
      "type": "node-terminal",
      "request": "launch",
      "command": "npm run dev"
    },
    {
      "name": "Next.js: debug client-side",
      "type": "chrome",
      "request": "launch",
      "url": "http://localhost:3000"
    }
  ]
}
```

**Usage:**
1. Set breakpoints in code
2. Press F5 to start debugging
3. Use Step Over (F10), Step Into (F11)

---

## 🐛 Common Bug Patterns

### State Not Updating

```typescript
// ❌ BAD: Direct mutation
function updatePost(id) {
  const post = posts.find(p => p.id === id)
  post.title = 'New Title'  // This won't trigger re-render!
  setPosts(posts)
}

// ✅ GOOD: Create new array
function updatePost(id) {
  setPosts(posts.map(post =>
    post.id === id
      ? { ...post, title: 'New Title' }
      : post
  ))
}
```

---

### Stale Closure

```typescript
// ❌ BAD: count will always be 0
function Component() {
  const [count, setCount] = useState(0)
  
  useEffect(() => {
    const timer = setInterval(() => {
      console.log(count)  // Always logs 0!
      setCount(count + 1)  // Only increments once
    }, 1000)
    
    return () => clearInterval(timer)
  }, [])  // Empty deps = stale closure
  
  return <div>{count}</div>
}

// ✅ GOOD: Use functional update
function Component() {
  const [count, setCount] = useState(0)
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCount(c => c + 1)  // Always uses latest value
    }, 1000)
    
    return () => clearInterval(timer)
  }, [])
  
  return <div>{count}</div>
}
```

---

### Race Conditions

```typescript
// ❌ BAD: Results can arrive out of order
function SearchComponent() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  
  useEffect(() => {
    searchAPI(query).then(data => {
      setResults(data)  // Wrong results if query changed!
    })
  }, [query])
}

// ✅ GOOD: Cancel previous request
function SearchComponent() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  
  useEffect(() => {
    let cancelled = false
    
    searchAPI(query).then(data => {
      if (!cancelled) {
        setResults(data)
      }
    })
    
    return () => {
      cancelled = true  // Cancel if query changes
    }
  }, [query])
}
```

---

## 📞 Getting Help

### Before Asking for Help

**Provide:**
1. What you expected to happen
2. What actually happened
3. Steps to reproduce
4. Error message (full stack trace)
5. Browser and OS version
6. Node version (`node --version`)
7. Relevant code snippet

**Example:**
```
ISSUE: Can't create new posts

Expected: Post should be created and appear in list
Actual: Nothing happens, no error shown

Steps:
1. Click "Report Issue"
2. Fill in title and description
3. Click "Submit"
4. Nothing happens

Error in console:
TypeError: Cannot read property 'id' of undefined
  at createPost (posts.store.ts:45)
  
Browser: Chrome 120.0.0
OS: macOS 14.0
Node: v18.17.0

Code:
const post = {
  title: data.title,
  description: data.description,
  authorId: user.id  // user is undefined here!
}
```

---

### Useful Commands

```bash
# Check versions
node --version
npm --version
next --version

# Check environment
printenv | grep NEXT_PUBLIC

# Check running processes
lsof -i :3000  # Check what's using port 3000

# Check logs
# Next.js logs are in terminal
# Browser logs in DevTools Console
# API logs in terminal or Vercel dashboard

# Validate code
npm run lint
npm run type-check
npm test

# Clean slate
rm -rf .next node_modules package-lock.json
npm install
npm run build
```

---

## 🆘 Emergency Procedures

### App Won't Start

```bash
# 1. Check port isn't in use
lsof -i :3000
kill -9 PID  # Kill process using port

# 2. Clear everything
rm -rf .next node_modules
npm ci
npm run dev

# 3. Check Node version
node --version  # Should be 18+
nvm use 18  # If using nvm

# 4. Check for syntax errors
npm run lint

# 5. Check environment variables
cat .env.local
# Make sure all required vars are set
```

---

### Database Corrupted

```bash
# 1. Backup current data (if possible)
pg_dump $DATABASE_URL > backup.sql

# 2. Reset database
npx prisma migrate reset

# 3. Restore from backup
psql $DATABASE_URL < backup.sql

# 4. If no backup, start fresh
npx prisma migrate reset
npx prisma db seed
```

---

### Lost All Data (localStorage)

```bash
# Unfortunately, localStorage data can't be recovered
# Prevention:
# 1. Export data regularly
# 2. Implement cloud backup
# 3. Use database instead of localStorage

# If you have backup:
const backup = JSON.parse(backupString)
localStorage.setItem('posts', JSON.stringify(backup.posts))
localStorage.setItem('currentUser', JSON.stringify(backup.user))
```

---

## 📚 Additional Resources

- **Next.js Docs:** https://nextjs.org/docs
- **React Docs:** https://react.dev
- **TypeScript Handbook:** https://www.typescriptlang.org/docs/
- **Tailwind Docs:** https://tailwindcss.com/docs
- **Prisma Docs:** https://www.prisma.io/docs
- **Stack Overflow:** Tag questions with `nextjs`, `react`, `typescript`

---

## 🎓 Prevention Tips

### Best Practices

1. **Always use TypeScript** - Catches errors at compile time
2. **Write tests** - Catches bugs before production
3. **Use linter** - Enforces code quality
4. **Add error boundaries** - Graceful error handling
5. **Log errors** - Use Sentry or similar
6. **Validate input** - Use Zod schemas
7. **Handle loading states** - Better UX
8. **Handle error states** - Show helpful messages
9. **Use try-catch** - Prevent app crashes
10. **Clean up effects** - Prevent memory leaks

### Code Review Checklist

- [ ] No console.log in production code
- [ ] All errors handled
- [ ] All async functions have try-catch
- [ ] All effects have cleanup
- [ ] No hardcoded values
- [ ] Environment variables used correctly
- [ ] Types are correct (no `any`)
- [ ] Tests pass
- [ ] Linter passes
- [ ] Build succeeds

---

**Still stuck? Create an issue with full details!**

