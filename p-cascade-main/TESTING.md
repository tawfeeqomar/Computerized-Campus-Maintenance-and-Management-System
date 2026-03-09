# 🧪 Testing Guide

Complete testing strategy and examples for Cascade. Ensure quality and reliability through comprehensive testing.

---

## 📋 Testing Overview

### Testing Pyramid

```
        /\
       /  \     E2E Tests (10%)
      /____\    - Full user flows
     /      \   
    /        \  Integration Tests (30%)
   /__________\ - Component + logic
  /            \
 /              \ Unit Tests (60%)
/________________\ - Functions, services, rules
```

### Testing Levels

1. **Unit Tests** - Test individual functions/components
2. **Integration Tests** - Test multiple units working together
3. **End-to-End Tests** - Test complete user flows
4. **Visual Tests** - Test UI appearance
5. **Performance Tests** - Test speed and load

---

## 🛠️ Setup

### Install Testing Dependencies

```bash
# Testing framework
npm install --save-dev jest @testing-library/react @testing-library/jest-dom

# React testing
npm install --save-dev @testing-library/react @testing-library/user-event

# E2E testing
npm install --save-dev @playwright/test

# API testing
npm install --save-dev supertest

# Mocking
npm install --save-dev jest-mock-extended

# Coverage
npm install --save-dev @jest/coverage-reporter
```

### Configure Jest

**File:** `jest.config.js`
```javascript
const nextJest = require('next/jest')

const createJestConfig = nextJest({
  dir: './'
})

const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/$1'
  },
  collectCoverageFrom: [
    'lib/**/*.{js,jsx,ts,tsx}',
    'components/**/*.{js,jsx,ts,tsx}',
    'features/**/*.{js,jsx,ts,tsx}',
    '!**/*.d.ts',
    '!**/node_modules/**'
  ],
  coverageThreshold: {
    global: {
      branches: 70,
      functions: 70,
      lines: 70,
      statements: 70
    }
  }
}

module.exports = createJestConfig(customJestConfig)
```

**File:** `jest.setup.js`
```javascript
import '@testing-library/jest-dom'

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter() {
    return {
      push: jest.fn(),
      replace: jest.fn(),
      prefetch: jest.fn()
    }
  },
  usePathname() {
    return '/'
  }
}))

// Mock environment variables
process.env.NEXT_PUBLIC_API_URL = 'http://localhost:3000/api'
```

### Configure Playwright

**File:** `playwright.config.ts`
```typescript
import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure'
  },
  projects: [
    {
      name: 'chromium',
      use: { browserName: 'chromium' }
    }
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI
  }
})
```

### Add Test Scripts

**File:** `package.json`
```json
{
  "scripts": {
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:all": "npm run test && npm run test:e2e"
  }
}
```

---

## 🧩 Unit Tests

### Testing Services

#### Statistics Service Test

**File:** `lib/services/__tests__/statistics.service.test.ts`
```typescript
import {
  calculateUserStatistics,
  calculatePostStatistics,
  calculateAverageResolveTime
} from '../statistics.service'
import { Post, IssueStatus } from '@/lib/types'

describe('Statistics Service', () => {
  const mockPosts: Post[] = [
    {
      id: 1,
      title: 'Test Post 1',
      status: 'posted',
      authorId: 'user1',
      createdAt: new Date('2025-01-01'),
      resolvedAt: null
    },
    {
      id: 2,
      title: 'Test Post 2',
      status: 'resolved',
      authorId: 'user1',
      createdAt: new Date('2025-01-01'),
      resolvedAt: new Date('2025-01-02')
    },
    {
      id: 3,
      title: 'Test Post 3',
      status: 'working',
      authorId: 'user2',
      createdAt: new Date('2025-01-01'),
      resolvedAt: null
    }
  ] as Post[]

  describe('calculateUserStatistics', () => {
    it('should calculate correct statistics for user', () => {
      const stats = calculateUserStatistics(mockPosts, 'user1')

      expect(stats.totalIssuesPosted).toBe(2)
      expect(stats.resolvedIssues).toBe(1)
      expect(stats.pendingIssues).toBe(1)
    })

    it('should return zero stats for non-existent user', () => {
      const stats = calculateUserStatistics(mockPosts, 'nonexistent')

      expect(stats.totalIssuesPosted).toBe(0)
      expect(stats.resolvedIssues).toBe(0)
    })
  })

  describe('calculatePostStatistics', () => {
    it('should calculate overall statistics', () => {
      const active = mockPosts.filter(p => p.status !== 'resolved')
      const resolved = mockPosts.filter(p => p.status === 'resolved')

      const stats = calculatePostStatistics(active, resolved)

      expect(stats.total).toBe(3)
      expect(stats.posted).toBe(1)
      expect(stats.working).toBe(1)
      expect(stats.resolved).toBe(1)
    })
  })

  describe('calculateAverageResolveTime', () => {
    it('should calculate average resolve time in hours', () => {
      const resolvedPosts = mockPosts.filter(p => p.status === 'resolved')
      const avgTime = calculateAverageResolveTime(resolvedPosts)

      expect(avgTime).toBe(24) // 1 day = 24 hours
    })

    it('should return undefined for no resolved posts', () => {
      const avgTime = calculateAverageResolveTime([])
      expect(avgTime).toBeUndefined()
    })
  })
})
```

#### Permission Rules Test

**File:** `lib/rules/__tests__/permissions.rules.test.ts`
```typescript
import { canPerform } from '../permissions.rules'
import { User, Post } from '@/lib/types'

describe('Permission Rules', () => {
  const student: User = {
    id: '1',
    name: 'Student',
    email: 'student@college.edu',
    role: 'student'
  } as User

  const hod: User = {
    id: '2',
    name: 'HOD',
    email: 'hod@college.edu',
    role: 'hod'
  } as User

  const post: Post = {
    id: 1,
    authorId: '1',
    title: 'Test'
  } as Post

  describe('post:create', () => {
    it('should allow authenticated users to create posts', () => {
      expect(canPerform(student, 'post:create')).toBe(true)
      expect(canPerform(hod, 'post:create')).toBe(true)
    })

    it('should not allow unauthenticated users', () => {
      expect(canPerform(null, 'post:create')).toBe(false)
    })
  })

  describe('post:delete', () => {
    it('should allow HOD to delete any post', () => {
      expect(canPerform(hod, 'post:delete', post)).toBe(true)
    })

    it('should allow author to delete own post', () => {
      expect(canPerform(student, 'post:delete', post)).toBe(true)
    })

    it('should not allow others to delete post', () => {
      const otherUser = { ...student, id: '99' }
      expect(canPerform(otherUser, 'post:delete', post)).toBe(false)
    })
  })

  describe('analytics:view', () => {
    it('should allow only HOD to view analytics', () => {
      expect(canPerform(hod, 'analytics:view')).toBe(true)
      expect(canPerform(student, 'analytics:view')).toBe(false)
    })
  })
})
```

### Testing Utilities

**File:** `lib/__tests__/utils.test.ts`
```typescript
import { formatDate, formatRelativeTime, getInitials, truncate } from '../utils'

describe('Utils', () => {
  describe('formatDate', () => {
    it('should format date correctly', () => {
      const date = new Date('2025-01-15T10:30:00Z')
      expect(formatDate(date)).toMatch(/Jan(uary)? 15, 2025/)
    })
  })

  describe('formatRelativeTime', () => {
    it('should show "just now" for recent dates', () => {
      const now = new Date()
      expect(formatRelativeTime(now)).toBe('just now')
    })

    it('should show hours ago', () => {
      const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000)
      expect(formatRelativeTime(twoHoursAgo)).toBe('2 hours ago')
    })
  })

  describe('getInitials', () => {
    it('should get initials from name', () => {
      expect(getInitials('John Doe')).toBe('JD')
      expect(getInitials('Alice')).toBe('A')
      expect(getInitials('Bob Smith Jr')).toBe('BS')
    })
  })

  describe('truncate', () => {
    it('should truncate long strings', () => {
      expect(truncate('Hello World', 5)).toBe('Hello...')
    })

    it('should not truncate short strings', () => {
      expect(truncate('Hi', 10)).toBe('Hi')
    })
  })
})
```

---

## 🔗 Integration Tests

### Testing Stores with Services

**File:** `features/posts/__tests__/posts-integration.test.ts`
```typescript
import { renderHook, act, waitFor } from '@testing-library/react'
import { usePostsStore } from '../store'
import * as statisticsService from '@/lib/services/statistics.service'

describe('Posts Store Integration', () => {
  beforeEach(() => {
    // Reset store
    usePostsStore.setState({
      posts: [],
      isLoading: false,
      error: null
    })
  })

  it('should load posts and calculate statistics', async () => {
    const { result } = renderHook(() => usePostsStore())

    // Mock posts
    const mockPosts = [
      { id: 1, title: 'Test 1', status: 'posted' },
      { id: 2, title: 'Test 2', status: 'resolved' }
    ]

    act(() => {
      result.current.setPosts(mockPosts)
    })

    // Verify statistics calculation works
    const stats = statisticsService.calculatePostStatistics(
      result.current.posts,
      result.current.resolvedPosts
    )

    expect(stats.total).toBeGreaterThan(0)
  })

  it('should handle errors gracefully', async () => {
    const { result } = renderHook(() => usePostsStore())

    act(() => {
      result.current.setError('Failed to load posts')
    })

    expect(result.current.error).toBe('Failed to load posts')
    expect(result.current.posts).toEqual([])
  })
})
```

### Testing Presenters

**File:** `lib/presenters/__tests__/useHomePresenter.test.tsx`
```typescript
import { renderHook } from '@testing-library/react'
import { useHomePresenter } from '../useHomePresenter'
import { useAuthStore } from '@/features/auth'
import { usePostsStore } from '@/features/posts'

// Mock stores
jest.mock('@/features/auth')
jest.mock('@/features/posts')

describe('useHomePresenter', () => {
  const mockUser = {
    id: '1',
    name: 'Test User',
    role: 'student'
  }

  const mockPosts = [
    { id: 1, title: 'Post 1', status: 'posted', authorId: '1' },
    { id: 2, title: 'Post 2', status: 'working', authorId: '2' }
  ]

  beforeEach(() => {
    (useAuthStore as jest.Mock).mockReturnValue(mockUser)
    (usePostsStore as jest.Mock).mockReturnValue({
      posts: mockPosts,
      isLoading: false
    })
  })

  it('should return formatted posts with permissions', () => {
    const { result } = renderHook(() => useHomePresenter())

    expect(result.current.posts).toHaveLength(2)
    expect(result.current.posts[0]).toHaveProperty('formattedDate')
    expect(result.current.posts[0]).toHaveProperty('canEdit')
    expect(result.current.posts[0]).toHaveProperty('canDelete')
  })

  it('should filter posts by status', () => {
    const { result, rerender } = renderHook(() => useHomePresenter())

    act(() => {
      result.current.setFilter('posted')
    })

    rerender()

    const postedPosts = result.current.posts.filter(p => p.status === 'posted')
    expect(postedPosts.length).toBeGreaterThan(0)
  })

  it('should calculate statistics', () => {
    const { result } = renderHook(() => useHomePresenter())

    expect(result.current.stats).toBeDefined()
    expect(result.current.stats.total).toBe(2)
    expect(result.current.stats.posted).toBe(1)
    expect(result.current.stats.working).toBe(1)
  })
})
```

---

## 🎭 Component Tests

### Testing Widgets

**File:** `components/widgets/__tests__/ProfileWidget.test.tsx`
```typescript
import { render, screen } from '@testing-library/react'
import { ProfileWidget } from '../ProfileWidget'

describe('ProfileWidget', () => {
  const mockUser = {
    name: 'John Doe',
    email: 'john@college.edu',
    role: 'Student',
    department: 'Computer Science',
    initials: 'JD',
    memberSince: 'January 15, 2025'
  }

  it('should render user information', () => {
    render(<ProfileWidget user={mockUser} canEdit={false} />)

    expect(screen.getByText('John Doe')).toBeInTheDocument()
    expect(screen.getByText('john@college.edu')).toBeInTheDocument()
    expect(screen.getByText('Student')).toBeInTheDocument()
  })

  it('should show edit button when canEdit is true', () => {
    render(<ProfileWidget user={mockUser} canEdit={true} />)

    expect(screen.getByText('Edit Profile')).toBeInTheDocument()
  })

  it('should not show edit button when canEdit is false', () => {
    render(<ProfileWidget user={mockUser} canEdit={false} />)

    expect(screen.queryByText('Edit Profile')).not.toBeInTheDocument()
  })

  it('should display initials in avatar', () => {
    render(<ProfileWidget user={mockUser} canEdit={false} />)

    expect(screen.getByText('JD')).toBeInTheDocument()
  })
})
```

### Testing Pages

**File:** `components/pages/__tests__/HomePage.test.tsx`
```typescript
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HomePage } from '../HomePage'
import * as presenter from '@/lib/presenters/useHomePresenter'

jest.mock('@/lib/presenters/useHomePresenter')

describe('HomePage', () => {
  const mockViewModel = {
    posts: [
      { id: 1, title: 'Test Post', status: 'posted', canEdit: true, canDelete: false }
    ],
    stats: { total: 1, posted: 1, working: 0, resolved: 0 },
    isLoading: false,
    canCreatePost: true,
    filter: 'all',
    setFilter: jest.fn(),
    sortOrder: 'desc',
    setSortOrder: jest.fn()
  }

  beforeEach(() => {
    (presenter.useHomePresenter as jest.Mock).mockReturnValue(mockViewModel)
  })

  it('should render page title', () => {
    render(<HomePage />)
    expect(screen.getByText('All Issues')).toBeInTheDocument()
  })

  it('should show create button when user can create', () => {
    render(<HomePage />)
    expect(screen.getByText('Report Issue')).toBeInTheDocument()
  })

  it('should not show create button when user cannot create', () => {
    const vm = { ...mockViewModel, canCreatePost: false }
    (presenter.useHomePresenter as jest.Mock).mockReturnValue(vm)

    render(<HomePage />)
    expect(screen.queryByText('Report Issue')).not.toBeInTheDocument()
  })

  it('should render statistics', () => {
    render(<HomePage />)
    expect(screen.getByText(/total/i)).toBeInTheDocument()
  })

  it('should render posts', () => {
    render(<HomePage />)
    expect(screen.getByText('Test Post')).toBeInTheDocument()
  })

  it('should call setFilter when filter button clicked', async () => {
    const user = userEvent.setup()
    render(<HomePage />)

    const postedFilter = screen.getByText('Posted')
    await user.click(postedFilter)

    expect(mockViewModel.setFilter).toHaveBeenCalledWith('posted')
  })
})
```

---

## 🌐 End-to-End Tests

### Authentication Flow

**File:** `e2e/auth.spec.ts`
```typescript
import { test, expect } from '@playwright/test'

test.describe('Authentication', () => {
  test('should login successfully', async ({ page }) => {
    await page.goto('/')

    // Should show login page
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible()

    // Fill login form
    await page.getByLabel('Email').fill('s1012025@college.edu')
    await page.getByLabel('Password').fill('S!9f_t8GpvL2')

    // Submit
    await page.getByRole('button', { name: 'Login' }).click()

    // Should redirect to home
    await expect(page.getByText('All Issues')).toBeVisible()
  })

  test('should show error on invalid credentials', async ({ page }) => {
    await page.goto('/')

    await page.getByLabel('Email').fill('wrong@email.com')
    await page.getByLabel('Password').fill('wrongpassword')
    await page.getByRole('button', { name: 'Login' }).click()

    await expect(page.getByText(/invalid/i)).toBeVisible()
  })

  test('should logout successfully', async ({ page }) => {
    // Login first
    await page.goto('/')
    await page.getByLabel('Email').fill('s1012025@college.edu')
    await page.getByLabel('Password').fill('S!9f_t8GpvL2')
    await page.getByRole('button', { name: 'Login' }).click()

    // Wait for home page
    await expect(page.getByText('All Issues')).toBeVisible()

    // Logout
    await page.getByRole('button', { name: 'User menu' }).click()
    await page.getByRole('menuitem', { name: 'Logout' }).click()

    // Should show login page
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible()
  })
})
```

### Post Creation Flow

**File:** `e2e/create-post.spec.ts`
```typescript
import { test, expect } from '@playwright/test'

test.describe('Post Creation', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/')
    await page.getByLabel('Email').fill('s1012025@college.edu')
    await page.getByLabel('Password').fill('S!9f_t8GpvL2')
    await page.getByRole('button', { name: 'Login' }).click()
    await expect(page.getByText('All Issues')).toBeVisible()
  })

  test('should create new post', async ({ page }) => {
    // Navigate to create page
    await page.getByRole('link', { name: 'Report Issue' }).click()
    await expect(page.getByText('Report Issue')).toBeVisible()

    // Fill form
    await page.getByLabel('Title').fill('Broken AC in Room 301')
    await page.getByLabel('Description').fill('The air conditioning unit is not working properly')
    await page.getByLabel('Room Number').fill('301A')

    // Submit
    await page.getByRole('button', { name: 'Submit' }).click()

    // Should show success and redirect
    await expect(page.getByText('Issue reported successfully')).toBeVisible()
    await expect(page.getByText('Broken AC in Room 301')).toBeVisible()
  })

  test('should show validation errors', async ({ page }) => {
    await page.getByRole('link', { name: 'Report Issue' }).click()

    // Submit empty form
    await page.getByRole('button', { name: 'Submit' }).click()

    // Should show errors
    await expect(page.getByText(/title.*required/i)).toBeVisible()
    await expect(page.getByText(/description.*required/i)).toBeVisible()
  })

  test('should upload images', async ({ page }) => {
    await page.getByRole('link', { name: 'Report Issue' }).click()

    await page.getByLabel('Title').fill('Test Post')
    await page.getByLabel('Description').fill('Test description with images')

    // Upload file
    await page.setInputFiles('input[type="file"]', ['./test-fixtures/test-image.jpg'])

    await page.getByRole('button', { name: 'Submit' }).click()

    // Verify post created with image
    await expect(page.getByAltText('Uploaded image')).toBeVisible()
  })
})
```

### Navigation Flow

**File:** `e2e/navigation.spec.ts`
```typescript
import { test, expect } from '@playwright/test'

test.describe('Navigation', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/')
    await page.getByLabel('Email').fill('s1012025@college.edu')
    await page.getByLabel('Password').fill('S!9f_t8GpvL2')
    await page.getByRole('button', { name: 'Login' }).click()
  })

  test('should navigate between views', async ({ page }) => {
    // Home
    await expect(page.getByText('All Issues')).toBeVisible()

    // My Issues
    await page.getByRole('link', { name: 'My Issues' }).click()
    await expect(page.getByText('Issues you\'ve reported')).toBeVisible()

    // Resolved
    await page.getByRole('link', { name: 'Resolved' }).click()
    await expect(page.getByText('Resolved Issues')).toBeVisible()

    // Account
    await page.getByRole('link', { name: 'Account' }).click()
    await expect(page.getByText('Account')).toBeVisible()
  })

  test('should highlight active navigation item', async ({ page }) => {
    await page.getByRole('link', { name: 'My Issues' }).click()

    const activeLink = page.getByRole('link', { name: 'My Issues' })
    await expect(activeLink).toHaveClass(/active|bg-primary/)
  })
})
```

---

## 📸 Visual Regression Tests

### Playwright Visual Comparison

**File:** `e2e/visual.spec.ts`
```typescript
import { test, expect } from '@playwright/test'

test.describe('Visual Regression', () => {
  test('home page matches screenshot', async ({ page }) => {
    await page.goto('/')
    
    // Login
    await page.getByLabel('Email').fill('s1012025@college.edu')
    await page.getByLabel('Password').fill('S!9f_t8GpvL2')
    await page.getByRole('button', { name: 'Login' }).click()
    
    // Wait for content
    await page.waitForSelector('[data-testid="home-page"]')
    
    // Take screenshot and compare
    await expect(page).toHaveScreenshot('home-page.png')
  })

  test('post card matches design', async ({ page }) => {
    await page.goto('/') // After login
    
    const postCard = page.locator('[data-testid="post-card"]').first()
    await expect(postCard).toHaveScreenshot('post-card.png')
  })
})
```

---

## ⚡ Performance Tests

### Lighthouse CI

**File:** `.lighthouserc.js`
```javascript
module.exports = {
  ci: {
    collect: {
      url: ['http://localhost:3000/'],
      numberOfRuns: 3
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.9 }],
        'categories:accessibility': ['error', { minScore: 0.9 }],
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'categories:seo': ['error', { minScore: 0.9 }]
      }
    }
  }
}
```

### Load Testing

**File:** `tests/load-test.js`
```javascript
import http from 'k6/http'
import { check, sleep } from 'k6'

export const options = {
  stages: [
    { duration: '30s', target: 20 },  // Ramp up
    { duration: '1m', target: 20 },   // Stay at 20 users
    { duration: '30s', target: 0 }    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests under 500ms
    http_req_failed: ['rate<0.01']    // Less than 1% errors
  }
}

export default function () {
  // Login
  const loginRes = http.post('http://localhost:3000/api/auth/login', {
    email: 'test@test.com',
    password: 'test'
  })
  
  check(loginRes, {
    'login successful': (r) => r.status === 200
  })
  
  const token = loginRes.json('data.token')
  
  // Get posts
  const postsRes = http.get('http://localhost:3000/api/posts', {
    headers: { Authorization: `Bearer ${token}` }
  })
  
  check(postsRes, {
    'posts loaded': (r) => r.status === 200,
    'posts not empty': (r) => r.json('data').length > 0
  })
  
  sleep(1)
}
```

---

## 📊 Coverage Reports

### Generate Coverage

```bash
# Run tests with coverage
npm run test:coverage

# View HTML report
open coverage/lcov-report/index.html
```

### Coverage Goals

| Type | Target |
|------|--------|
| Statements | 80% |
| Branches | 75% |
| Functions | 80% |
| Lines | 80% |

### Critical Files (100% Coverage Required)

- `lib/rules/permissions.rules.ts`
- `lib/services/statistics.service.ts`
- `lib/storage/*.ts`

---

## 🔄 CI/CD Integration

### GitHub Actions

**File:** `.github/workflows/test.yml`
```yaml
name: Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18

      - name: Install dependencies
        run: npm ci

      - name: Run linter
        run: npm run lint

      - name: Run unit tests
        run: npm run test:coverage

      - name: Upload coverage
        uses: codecov/codecov-action@v3
        with:
          files: ./coverage/lcov.info

      - name: Run E2E tests
        run: npm run test:e2e

      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
```

---

## 🐛 Debugging Tests

### Debug Unit Tests

```bash
# Run single test file
npm test -- statistics.service.test.ts

# Run tests matching pattern
npm test -- --testNamePattern="calculate"

# Run in watch mode
npm run test:watch

# Debug in VSCode
# Add breakpoint, press F5
```

### Debug E2E Tests

```bash
# Run in headed mode
npx playwright test --headed

# Run in debug mode
npx playwright test --debug

# Run specific test
npx playwright test auth.spec.ts

# Open trace viewer
npx playwright show-trace trace.zip
```

---

## ✅ Testing Checklist

Before marking feature complete:

### Unit Tests
- [ ] All services tested
- [ ] All rules tested
- [ ] All utilities tested
- [ ] Edge cases covered
- [ ] Error handling tested

### Integration Tests
- [ ] Stores + services tested
- [ ] Presenters tested
- [ ] API endpoints tested

### Component Tests
- [ ] All widgets tested
- [ ] All pages tested
- [ ] Props variants tested
- [ ] User interactions tested

### E2E Tests
- [ ] Auth flow tested
- [ ] Main user flows tested
- [ ] Error scenarios tested
- [ ] Navigation tested

### Performance
- [ ] Lighthouse score > 90
- [ ] Load test passed
- [ ] No memory leaks

### Coverage
- [ ] Overall > 80%
- [ ] Critical files 100%
- [ ] No untested code paths

---

**Happy Testing! 🧪**

For issues, see [TROUBLESHOOTING.md](./TROUBLESHOOTING.md)

