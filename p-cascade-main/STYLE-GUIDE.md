# 📖 Code Style Guide

**Comprehensive coding standards for Cascade**

---

## Table of Contents

1. [TypeScript Style](#typescript-style)
2. [React/Next.js Patterns](#reactnextjs-patterns)
3. [File Naming](#file-naming)
4. [Code Organization](#code-organization)
5. [Import Order](#import-order)
6. [Naming Conventions](#naming-conventions)
7. [Comments & Documentation](#comments--documentation)
8. [Error Handling](#error-handling)
9. [Testing Conventions](#testing-conventions)
10. [Git Commit Messages](#git-commit-messages)
11. [Code Review Guidelines](#code-review-guidelines)

---

## TypeScript Style

### General Rules

```typescript
// ✅ Good: Explicit types
function calculateTotal(items: Item[]): number {
  return items.reduce((sum, item) => sum + item.price, 0);
}

// ❌ Bad: any type
function calculateTotal(items: any): any {
  return items.reduce((sum: any, item: any) => sum + item.price, 0);
}

// ✅ Good: Type inference when obvious
const username = 'john.doe';  // string inferred
const count = 42;  // number inferred

// ❌ Bad: Unnecessary explicit types
const username: string = 'john.doe';
```

### Interfaces vs Types

```typescript
// ✅ Use interfaces for object shapes (can be extended)
interface User {
  id: string;
  name: string;
  role: UserRole;
}

interface Student extends User {
  studentId: string;
}

// ✅ Use types for unions, intersections, primitives
type UserRole = 'student' | 'hod' | 'department';
type Nullable<T> = T | null;
type UserWithPosts = User & { posts: Post[] };

// ❌ Bad: Using type when interface is better
type User = {
  id: string;
  name: string;
};
```

### Nullability

```typescript
// ✅ Good: Use optional chaining
const email = user?.contact?.email;

// ✅ Good: Nullish coalescing
const displayName = user.name ?? 'Anonymous';

// ❌ Bad: Verbose null checks
const email = user && user.contact && user.contact.email;
const displayName = user.name !== null && user.name !== undefined 
  ? user.name 
  : 'Anonymous';
```

### Generics

```typescript
// ✅ Good: Descriptive generic names for complex types
interface ApiResponse<TData, TError = Error> {
  data: TData | null;
  error: TError | null;
  isLoading: boolean;
}

// ✅ Good: Single letter for simple utilities
function first<T>(arr: T[]): T | undefined {
  return arr[0];
}

// ❌ Bad: Unclear generic names
interface ApiResponse<A, B> {
  data: A;
  error: B;
}
```

### Enums vs Union Types

```typescript
// ✅ Prefer union types (better tree-shaking, more type-safe)
type Status = 'pending' | 'in-progress' | 'resolved';

// ❌ Avoid enums unless you need reverse mapping
enum Status {
  Pending = 'pending',
  InProgress = 'in-progress',
  Resolved = 'resolved',
}

// Exception: When you need the enum object itself
const statusOptions = Object.values(Status);
```

---

## React/Next.js Patterns

### Component Structure

```tsx
// ✅ Good: Consistent component structure
import React from 'react';
import { SomeLib } from 'external-lib';
import { useCustomHook } from '@/hooks/use-custom-hook';
import { Button } from '@/components/ui/button';
import type { ComponentProps } from './types';

interface Props {
  title: string;
  onSubmit: () => void;
  isLoading?: boolean;
}

export function MyComponent({ title, onSubmit, isLoading = false }: Props) {
  // Hooks
  const [state, setState] = useState('');
  const data = useCustomHook();
  
  // Derived state
  const isValid = state.length > 0;
  
  // Event handlers
  const handleClick = () => {
    if (!isValid) return;
    onSubmit();
  };
  
  // Effects
  useEffect(() => {
    // Side effects
  }, []);
  
  // Early returns
  if (isLoading) return <Spinner />;
  
  // Main render
  return (
    <div>
      <h1>{title}</h1>
      <Button onClick={handleClick} disabled={!isValid}>
        Submit
      </Button>
    </div>
  );
}
```

### Hooks Rules

```tsx
// ✅ Good: Custom hooks start with "use"
function useUser() {
  const [user, setUser] = useState(null);
  return { user, setUser };
}

// ✅ Good: Hooks at top level, same order
function Component() {
  const user = useAuth();  // Always first
  const [state, setState] = useState('');  // Always second
  
  // ... rest of component
}

// ❌ Bad: Conditional hooks
function Component({ condition }) {
  if (condition) {
    const data = useData();  // ❌ Never do this
  }
}

// ✅ Fix: Hook at top level, conditionally use data
function Component({ condition }) {
  const data = useData();
  
  if (!condition) return null;
  
  return <div>{data}</div>;
}
```

### Props

```tsx
// ✅ Good: Destructure props
export function Card({ title, description, className }: CardProps) {
  return <div className={className}>{title}</div>;
}

// ❌ Bad: Using props object
export function Card(props: CardProps) {
  return <div className={props.className}>{props.title}</div>;
}

// ✅ Good: Default props via destructuring
export function Card({ title, isActive = false }: CardProps) {
  // ...
}

// ❌ Bad: defaultProps (deprecated in React 18+)
Card.defaultProps = {
  isActive: false,
};
```

### Event Handlers

```tsx
// ✅ Good: Inline for simple handlers
<button onClick={() => setIsOpen(true)}>Open</button>

// ✅ Good: Named function for complex handlers
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  await submitForm();
};

<form onSubmit={handleSubmit}>...</form>

// ❌ Bad: Binding in render
<button onClick={this.handleClick.bind(this)}>Click</button>

// Naming convention: handle[Event] or on[Event]
handleClick, handleSubmit, onUserLogin
```

### Conditional Rendering

```tsx
// ✅ Good: Boolean &&
{isLoading && <Spinner />}

// ✅ Good: Ternary for either/or
{isLoading ? <Spinner /> : <Content />}

// ✅ Good: Early return for complex conditions
if (error) return <Error message={error} />;
if (isLoading) return <Spinner />;
return <Content data={data} />;

// ❌ Bad: Nested ternaries
{isLoading ? <Spinner /> : error ? <Error /> : <Content />}

// ✅ Fix: Use helper function or early returns
const renderContent = () => {
  if (isLoading) return <Spinner />;
  if (error) return <Error />;
  return <Content />;
};
```

### List Rendering

```tsx
// ✅ Good: Key on direct child
{items.map(item => (
  <Card key={item.id} {...item} />
))}

// ❌ Bad: Index as key (only if no unique id AND list is static)
{items.map((item, index) => (
  <Card key={index} {...item} />
))}

// ❌ Bad: Key on Fragment
{items.map(item => (
  <React.Fragment key={item.id}>
    <Card {...item} />
  </React.Fragment>
))}
```

---

## File Naming

### Conventions

```
✅ Components (PascalCase):
   Button.tsx
   UserProfile.tsx
   PostCard.tsx

✅ Hooks (camelCase, starts with "use"):
   use-auth.ts
   use-posts.ts
   use-mobile.ts

✅ Utilities (camelCase):
   format-date.ts
   validate-email.ts
   api-client.ts

✅ Types (camelCase or PascalCase):
   types.ts
   User.types.ts

✅ Config (lowercase or kebab-case):
   config.ts
   tailwind.config.js
   next.config.mjs

✅ Pages (lowercase, Next.js convention):
   page.tsx
   layout.tsx
   [id]/page.tsx
```

### Directory Structure

```
components/
  ├── ui/              # Atomic UI components
  │   ├── Button.tsx
  │   ├── Card.tsx
  ├── shared/          # Shared complex components
  │   ├── PostCard.tsx
  │   ├── StatusBadge.tsx
  ├── widgets/         # Feature widgets
  │   ├── ProfileWidget.tsx
  ├── pages/           # Page containers
  │   ├── HomePage.tsx
  └── layout/          # Layout components
      ├── Sidebar.tsx
```

---

## Code Organization

### File Length

- **Max 300 lines** per file
- Split larger files into smaller modules
- Extract complex logic into separate files

### Function Length

- **Max 50 lines** per function
- Extract complex logic into helper functions
- One level of abstraction per function

### Component Complexity

```tsx
// ✅ Good: Simple, single responsibility
export function UserAvatar({ user }: { user: User }) {
  return (
    <Avatar>
      <AvatarImage src={user.avatar} alt={user.name} />
      <AvatarFallback>{user.name[0]}</AvatarFallback>
    </Avatar>
  );
}

// ❌ Bad: Too much logic in component
export function UserProfile() {
  // 200 lines of hooks, state, logic, handlers...
  // Massive return with nested JSX
}

// ✅ Fix: Extract logic to presenter, break into widgets
export function UserProfile() {
  const { user, stats, actions } = useUserProfilePresenter();
  
  return (
    <>
      <ProfileHeader user={user} />
      <ProfileStats stats={stats} />
      <ProfileActions actions={actions} />
    </>
  );
}
```

---

## Import Order

### Standard Order

```typescript
// 1. React/Next.js
import React, { useState, useEffect } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';

// 2. External libraries
import { z } from 'zod';
import { create } from 'zustand';

// 3. Internal modules (absolute imports, alphabetical)
import { useAuth } from '@/features/auth';
import { usePosts } from '@/features/posts';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { formatDate } from '@/lib/utils';

// 4. Relative imports
import { LocalComponent } from './LocalComponent';
import { helperFunction } from './helpers';

// 5. Types (separate or with type keyword)
import type { User, Post } from '@/lib/types';

// 6. Styles (if any)
import styles from './Component.module.css';
```

### Auto-sorting with Prettier

```json
// .prettierrc
{
  "plugins": ["@trivago/prettier-plugin-sort-imports"],
  "importOrder": [
    "^react",
    "^next",
    "<THIRD_PARTY_MODULES>",
    "^@/",
    "^[./]"
  ],
  "importOrderSeparation": true,
  "importOrderSortSpecifiers": true
}
```

---

## Naming Conventions

### Variables

```typescript
// ✅ camelCase for variables
const userName = 'John';
const isActive = true;
const totalCount = 42;

// ✅ Boolean variables: is/has/should/can
const isLoading = false;
const hasPermission = true;
const shouldRefetch = false;
const canDelete = true;

// ❌ Bad: Unclear names
const flag = true;
const data = {};
const temp = 123;
```

### Functions

```typescript
// ✅ Verbs for functions
function getUser() {}
function calculateTotal() {}
function validateEmail() {}
function handleClick() {}

// ✅ Boolean functions: is/has/should/can
function isValid() {}
function hasPermission() {}
function shouldUpdate() {}
function canAccess() {}

// ❌ Bad: Nouns for functions
function user() {}
function total() {}
```

### Constants

```typescript
// ✅ UPPER_SNAKE_CASE for true constants
const MAX_FILE_SIZE = 5242880;
const API_BASE_URL = 'https://api.example.com';
const DEFAULT_TIMEOUT = 5000;

// ✅ camelCase for config objects
const config = {
  apiUrl: 'https://api.example.com',
  timeout: 5000,
};
```

### Classes & Interfaces

```typescript
// ✅ PascalCase
class UserService {}
interface UserProfile {}
type UserRole = 'student' | 'hod';
```

---

## Comments & Documentation

### JSDoc Comments

```typescript
/**
 * Calculates the total price of all items in the cart.
 * 
 * @param items - Array of cart items
 * @param taxRate - Tax rate as decimal (e.g., 0.1 for 10%)
 * @returns Total price including tax
 * 
 * @example
 * ```typescript
 * const total = calculateTotal([{ price: 100 }], 0.1);
 * // Returns: 110
 * ```
 */
export function calculateTotal(
  items: CartItem[],
  taxRate: number
): number {
  const subtotal = items.reduce((sum, item) => sum + item.price, 0);
  return subtotal * (1 + taxRate);
}
```

### Inline Comments

```typescript
// ✅ Good: Explain WHY, not WHAT
// Retry logic needed because third-party API is unreliable
await retryAsync(() => fetchData(), 3);

// ❌ Bad: Obvious comment
// Loop through users
users.forEach(user => {});

// ✅ Good: Complex logic explanation
// Binary search requires sorted array; sort by timestamp DESC
const sorted = items.sort((a, b) => b.timestamp - a.timestamp);

// ❌ Bad: Commented-out code (delete instead)
// const oldFunction = () => {};
```

### TODO Comments

```typescript
// TODO: Add pagination (issue #123)
// FIXME: Race condition when multiple users update simultaneously
// HACK: Temporary workaround until API v2 is ready
// NOTE: This function is called from external webhook
```

---

## Error Handling

### Try-Catch

```typescript
// ✅ Good: Specific error handling
try {
  const data = await fetchData();
  return data;
} catch (error) {
  if (error instanceof NetworkError) {
    console.error('Network error:', error.message);
    return getCachedData();
  }
  
  if (error instanceof ValidationError) {
    console.error('Validation failed:', error.errors);
    return null;
  }
  
  // Unexpected error
  console.error('Unexpected error:', error);
  throw error;
}

// ❌ Bad: Silent failure
try {
  await fetchData();
} catch (error) {
  // Nothing
}

// ❌ Bad: Catching but not handling
try {
  await fetchData();
} catch (error) {
  console.log(error);  // Just logging is not handling
}
```

### Error Messages

```typescript
// ✅ Good: Descriptive error messages
throw new Error(`Failed to fetch user with ID ${userId}: ${error.message}`);

// ❌ Bad: Generic error message
throw new Error('Error');

// ✅ Good: Custom error classes
class AuthenticationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthenticationError';
  }
}
```

---

## Testing Conventions

### Test File Naming

```
Button.tsx → Button.test.tsx
use-auth.ts → use-auth.test.ts
utils.ts → utils.test.ts
```

### Test Structure

```typescript
describe('UserService', () => {
  describe('getUser', () => {
    it('should return user when found', async () => {
      // Arrange
      const userId = '123';
      const expectedUser = { id: userId, name: 'John' };
      
      // Act
      const result = await userService.getUser(userId);
      
      // Assert
      expect(result).toEqual(expectedUser);
    });
    
    it('should throw error when user not found', async () => {
      // Arrange
      const userId = 'invalid';
      
      // Act & Assert
      await expect(userService.getUser(userId)).rejects.toThrow();
    });
  });
});
```

### Test Naming

```typescript
// ✅ Good: Descriptive test names
it('should return empty array when no posts exist')
it('should filter posts by department')
it('should throw AuthError when token is invalid')

// ❌ Bad: Vague test names
it('works')
it('test 1')
it('returns data')
```

---

## Git Commit Messages

### Format

```
type(scope): subject

body (optional)

footer (optional)
```

### Types

- **feat**: New feature
- **fix**: Bug fix
- **docs**: Documentation changes
- **style**: Code style changes (formatting, no logic change)
- **refactor**: Code refactoring
- **test**: Adding/updating tests
- **chore**: Build process, dependencies

### Examples

```bash
# ✅ Good commits
feat(auth): add password reset functionality
fix(api): resolve race condition in user creation
docs(readme): update installation instructions
refactor(posts): extract statistics logic to service
test(auth): add integration tests for login flow
chore(deps): upgrade Next.js to v14

# ❌ Bad commits
update stuff
fix bug
changes
wip
```

### Body & Footer

```
feat(posts): add comment functionality

- Add Comment model to database
- Create API endpoints for CRUD operations
- Implement CommentWidget component
- Add real-time updates via WebSocket

Closes #123
Breaking Change: API v1 deprecated
```

---

## Code Review Guidelines

### For Authors

**Before submitting PR:**
- [ ] All tests pass
- [ ] No linter errors
- [ ] Self-reviewed code
- [ ] Added tests for new features
- [ ] Updated documentation
- [ ] Checked accessibility
- [ ] No console.logs in production code

### For Reviewers

**Check for:**
- [ ] Follows architecture (7 layers)
- [ ] No breaking changes (or documented)
- [ ] Error handling present
- [ ] Security issues addressed
- [ ] Performance considerations
- [ ] Accessibility compliant
- [ ] Tests cover new code
- [ ] Code is readable & maintainable

**Review tone:**
```
✅ "Consider extracting this logic to a service for reusability"
✅ "Could we add a test case for the error scenario?"
✅ "This might have performance implications with large datasets"

❌ "This is wrong"
❌ "Why didn't you do it this way?"
```

---

## Tooling

### ESLint Config

```json
{
  "extends": [
    "next/core-web-vitals",
    "plugin:@typescript-eslint/recommended",
    "prettier"
  ],
  "rules": {
    "no-console": ["warn", { "allow": ["error", "warn"] }],
    "@typescript-eslint/no-unused-vars": ["error", { 
      "argsIgnorePattern": "^_" 
    }],
    "@typescript-eslint/no-explicit-any": "error"
  }
}
```

### Prettier Config

```json
{
  "semi": true,
  "trailingComma": "es5",
  "singleQuote": true,
  "printWidth": 100,
  "tabWidth": 2,
  "arrowParens": "always"
}
```

---

## Enforcement

### Pre-commit Hooks

```json
// package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged"
    }
  },
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --fix",
      "prettier --write"
    ]
  }
}
```

---

**Last Updated:** October 2025  
**Version:** 1.0.0

