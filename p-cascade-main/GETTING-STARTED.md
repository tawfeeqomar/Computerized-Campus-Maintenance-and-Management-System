# 🚀 Getting Started with Cascade

Complete onboarding guide for new developers. Follow this guide to get up and running quickly.

---

## 📋 Prerequisites

Before you begin, ensure you have:

### Required
- **Node.js 18+** - [Download](https://nodejs.org/)
- **npm or yarn** - Comes with Node.js
- **Git** - [Download](https://git-scm.com/)
- **Code Editor** - VS Code recommended

### Recommended
- **PostgreSQL** - Or use free tier (Supabase, Neon)
- **Redis** - For caching (optional for development)
- **Docker** - For containerized development (optional)

### Check Versions
```bash
node --version   # Should be 18+
npm --version    # Should be 8+
git --version    # Any recent version
```

---

## 🎯 Installation Steps

### Step 1: Clone Repository

```bash
# Clone the repository
git clone https://github.com/your-org/cascade.git

# Navigate to project
cd Cascade-1

# Check you're in the right directory
ls  # Should see app/, components/, lib/, etc.
```

### Step 2: Install Dependencies

```bash
# Install all packages
npm install

# This will take 2-3 minutes
# You'll see packages being installed
```

**If you get errors:**
- Clear npm cache: `npm cache clean --force`
- Delete node_modules: `rm -rf node_modules`
- Try again: `npm install`

### Step 3: Environment Setup

```bash
# Copy example environment file
cp .env.example .env.local

# Open .env.local in your editor
code .env.local  # VS Code
# or
nano .env.local  # Terminal

# Add your values (see below)
```

**Minimum .env.local for development:**
```env
# Database (use Supabase free tier)
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT].supabase.co:5432/postgres"

# JWT Secret (generate random string)
JWT_SECRET="your-super-secret-key-change-this"

# App URLs
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Storage mode (use 'local' for development)
NEXT_PUBLIC_STORAGE_MODE="local"
```

**Generate JWT Secret:**
```bash
# On Mac/Linux:
openssl rand -base64 32

# Or use this simple one for development:
JWT_SECRET="dev-secret-key-change-in-production"
```

### Step 4: Database Setup

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Seed database with demo data (optional)
npx prisma db seed
```

**If you don't have a database yet:**
1. Go to [Supabase](https://supabase.com/)
2. Create free account
3. Create new project
4. Copy database URL from Settings → Database
5. Paste in `.env.local`

### Step 5: Start Development Server

```bash
# Start the server
npm run dev

# You should see:
# ✓ Ready in 2.5s
# ○ Local: http://localhost:3000
```

### Step 6: Open in Browser

1. Open browser
2. Go to `http://localhost:3000`
3. You should see the login page
4. Use demo credentials (see below)

**Demo Credentials:**
```
Student:
Email: s1012025@college.edu
Password: S!9f_t8GpvL2

HOD:
Email: hod.cse@college.edu  
Password: hodCSE2025@

Department:
Email: cse@college.edu
Password: deptCSE#2025
```

---

## 🎉 Success! You're Running

If you see the login page and can log in, you're all set!

**Next Steps:**
1. Explore the app (create posts, view stats)
2. Read [ARCHITECTURE.md](./ARCHITECTURE.md) to understand structure
3. Follow [IMPLEMENTATION-PLAN.md](./IMPLEMENTATION-PLAN.md) to start coding

---

## 📁 Project Structure Walkthrough

Let's understand what each folder does:

```
Cascade-1/
│
├── app/                      # Next.js App Router
│   ├── page.tsx             # Main entry point
│   ├── layout.tsx           # Root layout
│   ├── globals.css          # Global styles
│   └── api/                 # API routes (backend)
│       ├── auth/            # Authentication endpoints
│       └── posts/           # Posts endpoints
│
├── features/                # State Management
│   ├── auth/
│   │   ├── store.ts         # Auth state (Zustand)
│   │   └── index.ts         # Public exports
│   └── posts/
│       ├── store.ts         # Posts state
│       └── index.ts
│
├── lib/                     # Core Logic
│   ├── services/            # Business logic (pure functions)
│   │   ├── statistics.service.ts
│   │   ├── post.service.ts
│   │   └── user.service.ts
│   │
│   ├── rules/               # Decision engine
│   │   ├── permissions.rules.ts
│   │   ├── validation.rules.ts
│   │   └── display.rules.ts
│   │
│   ├── registry/            # Configuration
│   │   ├── navigation.registry.ts
│   │   └── fields.registry.ts
│   │
│   ├── presenters/          # UI coordinators
│   │   ├── useHomePresenter.ts
│   │   ├── useAccountPresenter.ts
│   │   └── ...
│   │
│   ├── schemas/             # Validation schemas
│   │   ├── post.schema.ts
│   │   └── user.schema.ts
│   │
│   ├── storage/             # Persistence layer
│   │   ├── index.ts
│   │   ├── local-storage-adapter.ts
│   │   └── api-storage-adapter.ts
│   │
│   ├── types.ts             # TypeScript types
│   ├── config.ts            # App configuration
│   └── utils.ts             # Utility functions
│
├── components/              # UI Components
│   ├── pages/               # Page containers
│   │   ├── HomePage.tsx
│   │   ├── AccountPage.tsx
│   │   └── ...
│   │
│   ├── widgets/             # Reusable UI blocks
│   │   ├── ProfileWidget.tsx
│   │   ├── StatisticsWidget.tsx
│   │   └── ...
│   │
│   ├── shared/              # Shared components
│   │   ├── PostCard.tsx
│   │   ├── StatusBadge.tsx
│   │   └── ...
│   │
│   ├── layout/              # Layout components
│   │   └── Sidebar.tsx
│   │
│   ├── auth/                # Auth components
│   │   └── LoginPage.tsx
│   │
│   └── ui/                  # Base UI (shadcn)
│       ├── button.tsx
│       ├── card.tsx
│       └── ...
│
├── public/                  # Static files
│   └── images/
│
├── prisma/                  # Database
│   ├── schema.prisma        # Database schema
│   └── migrations/          # Migration history
│
└── [documentation]/         # All docs
```

---

## 🛠️ Development Tools Setup

### VS Code Extensions (Recommended)

Install these extensions for the best experience:

1. **ESLint** - Code quality
2. **Prettier** - Code formatting
3. **Tailwind CSS IntelliSense** - Tailwind autocomplete
4. **Prisma** - Database schema highlighting
5. **TypeScript Importer** - Auto-import

**Quick Install:**
1. Open VS Code
2. Press `Cmd+Shift+X` (Mac) or `Ctrl+Shift+X` (Windows)
3. Search and install each extension

### VS Code Settings

Create `.vscode/settings.json`:
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "typescript.enablePromptUseWorkspaceTsdk": true
}
```

### Browser Extensions

1. **React DevTools** - Debug React components
2. **Redux DevTools** - Debug Zustand state (yes, it works!)

---

## 📚 Understanding the Architecture

### The 7 Layers (Quick Overview)

**Think of it like a building:**

```
┌─────────────────┐
│  7. Widgets     │  What user sees (buttons, cards)
├─────────────────┤
│  6. Pages       │  Combines widgets
├─────────────────┤
│  5. Presenters  │  Prepares data for pages
├─────────────────┤
│  4. Rules       │  Decides what's allowed
├─────────────────┤
│  3. Services    │  Business calculations
├─────────────────┤
│  2. State       │  Holds data in memory
├─────────────────┤
│  1. Storage     │  Saves to database/localStorage
└─────────────────┘
```

**Communication Rule:**
- Data flows **up** (Storage → State → Services → Presenters → UI)
- Commands flow **down** (UI → Presenters → Services → State → Storage)
- **Never skip layers!**

**Example Flow - User clicks "Like Post":**
1. **Widget** (Layer 7): User clicks like button
2. **Page** (Layer 6): Passes click to presenter
3. **Presenter** (Layer 5): Calls service to process like
4. **Service** (Layer 3): Adds user to likes array
5. **State** (Layer 2): Updates posts in memory
6. **Storage** (Layer 1): Saves to database

---

## 🎓 Common Tasks

### Task 1: Run the App

```bash
npm run dev
```
Open `http://localhost:3000`

### Task 2: View Database

```bash
npx prisma studio
```
Opens visual database browser at `http://localhost:5555`

### Task 3: Run Tests

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test:coverage
```

### Task 4: Check for Errors

```bash
# TypeScript errors
npm run type-check

# Linting errors
npm run lint

# Fix linting errors automatically
npm run lint -- --fix
```

### Task 5: Build for Production

```bash
npm run build
npm start
```

### Task 6: Add a New Package

```bash
npm install package-name

# Example:
npm install date-fns
```

### Task 7: Create Database Migration

```bash
# After changing prisma/schema.prisma
npx prisma migrate dev --name add_new_feature
```

---

## 🐛 Troubleshooting Setup

### Port 3000 Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill it
kill -9 PID

# Or use different port
PORT=3001 npm run dev
```

### Database Connection Failed

```bash
# Check DATABASE_URL in .env.local
echo $DATABASE_URL

# Test connection
npx prisma studio

# If using Supabase, check:
# 1. Project is running
# 2. Password is correct
# 3. Database URL has correct format
```

### Module Not Found Errors

```bash
# Clear and reinstall
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors

```bash
# Restart TypeScript server in VS Code
# Cmd+Shift+P → "TypeScript: Restart TS Server"

# Or check tsconfig.json is correct
```

---

## 📖 Learning Path

### Week 1: Understanding

**Day 1-2:** Explore the app
- Click around
- Create posts
- View statistics
- Try different user roles

**Day 3-4:** Read documentation
- [ARCHITECTURE.md](./ARCHITECTURE.md) - Understand structure
- [CONTRIBUTING.md](./CONTRIBUTING.md) - Learn patterns

**Day 5-7:** Study code
- Read one file from each layer
- Trace a feature from UI to database
- Understand data flow

### Week 2: Small Changes

**Day 8-9:** Make small UI changes
- Change button colors
- Add new text
- Modify layout

**Day 10-11:** Add simple feature
- Add "Favorite" button to posts
- Follow CONTRIBUTING.md example
- Write tests

**Day 12-14:** Fix a bug
- Pick an issue from GitHub
- Follow troubleshooting guide
- Submit PR

### Week 3+: Real Development

Now you're ready to:
- Add complex features
- Refactor existing code
- Review others' PRs
- Contribute to architecture decisions

---

## 💡 Tips for Success

### 1. Follow the Architecture

❌ **Don't:**
```typescript
// In PostCard.tsx (UI layer)
const likePost = usePostsStore(state => state.likePost)  // Skip layers!
```

✅ **Do:**
```typescript
// Use presenter pattern
const { onLike } = useHomePresenter()  // Respects layers
```

### 2. Use TypeScript Properly

❌ **Don't:**
```typescript
function myFunction(data: any) {  // No any!
  return data.value
}
```

✅ **Do:**
```typescript
function myFunction(data: MyType): string {
  return data.value
}
```

### 3. Write Tests

For every feature you add:
- Unit test for service/rule
- Component test for UI
- E2E test for main flow

### 4. Ask Questions

If stuck:
1. Check documentation first
2. Search closed issues/PRs
3. Ask in discussions
4. Tag maintainers if urgent

### 5. Make Small PRs

Better to have:
- 5 small, focused PRs
- Than 1 huge PR with everything

---

## 🎯 Your First Contribution

**Ready to contribute? Here's a good first task:**

### Add "Last Login" to User Profile

**Steps:**

1. **Add to types** (`lib/types.ts`):
```typescript
interface User {
  // ... existing fields
  lastLoginAt?: Date  // Add this
}
```

2. **Update store** (`features/auth/store.ts`):
```typescript
login: async (email, password) => {
  const user = await authenticate(email, password)
  user.lastLoginAt = new Date()  // Add this
  set({ user, isAuthenticated: true })
}
```

3. **Update presenter** (`lib/presenters/useAccountPresenter.ts`):
```typescript
const displayUser = {
  // ... existing fields
  lastLogin: user.lastLoginAt
    ? formatDate(user.lastLoginAt)
    : 'Never'
}
```

4. **Update UI** (`components/widgets/ProfileWidget.tsx`):
```typescript
<InfoRow
  icon={Clock}
  label="Last Login"
  value={user.lastLogin}
/>
```

5. **Write test** (`components/widgets/__tests__/ProfileWidget.test.tsx`)
6. **Submit PR**

**Estimated time:** 30-60 minutes

---

## 📞 Getting Help

### Documentation
- **General:** [README.md](./README.md)
- **Architecture:** [ARCHITECTURE.md](./ARCHITECTURE.md)
- **Bugs:** [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)
- **Contributing:** [CONTRIBUTING.md](./CONTRIBUTING.md)

### Community
- **Questions:** GitHub Discussions
- **Bugs:** GitHub Issues
- **Security:** See [SECURITY.md](./SECURITY.md)

---

## ✅ Onboarding Checklist

Complete these to consider yourself onboarded:

### Setup
- [ ] Installed Node.js 18+
- [ ] Cloned repository
- [ ] Installed dependencies
- [ ] Set up environment variables
- [ ] Database running
- [ ] App running on localhost:3000
- [ ] Can log in with demo credentials

### Understanding
- [ ] Read ARCHITECTURE.md
- [ ] Read CONTRIBUTING.md
- [ ] Explored app features
- [ ] Understand 7-layer system
- [ ] Know where each layer lives

### Development
- [ ] VS Code extensions installed
- [ ] Can run tests
- [ ] Can run linter
- [ ] Can build for production
- [ ] Made first code change
- [ ] Submitted first PR

---

**🎉 Congratulations! You're now ready to contribute to Cascade!**

**Next:** Follow [IMPLEMENTATION-PLAN.md](./IMPLEMENTATION-PLAN.md) to start coding!

