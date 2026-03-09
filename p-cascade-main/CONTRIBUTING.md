# 🤝 Contributing Guide

How to add features, fix bugs, and contribute to Cascade. Follow this guide to maintain architecture consistency.

---

## 📋 Table of Contents

1. [Getting Started](#getting-started)
2. [Architecture Rules](#architecture-rules)
3. [Adding Features](#adding-features)
4. [Coding Standards](#coding-standards)
5. [Git Workflow](#git-workflow)
6. [Testing Requirements](#testing-requirements)
7. [Documentation](#documentation)
8. [Review Process](#review-process)

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Git
- Code editor (VS Code recommended)
- Understanding of React, Next.js, TypeScript

### Initial Setup

```bash
# 1. Clone repository
git clone https://github.com/your-org/cascade.git
cd cascade

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env.local
# Edit .env.local with your values

# 4. Run database migrations
npx prisma generate
npx prisma migrate dev

# 5. Start development server
npm run dev

# 6. Open in browser
# http://localhost:3000
```

### Development Tools

**Required:**
- ESLint (for code quality)
- Prettier (for formatting)
- TypeScript (for type checking)

**Recommended:**
- React DevTools (browser extension)
- VS Code extensions:
  - ESLint
  - Prettier
  - Tailwind CSS IntelliSense
  - Prisma

---

## 🏗️ Architecture Rules

### The 7 Layers

**IMPORTANT:** Respect layer boundaries. Never skip layers!

```
7. UI Components (widgets)     ← Pure presentation
6. Page Containers             ← Thin glue
5. Presenters                  ← UI logic coordinator
4. Registry & Rules            ← Configuration & decisions
3. Services                    ← Business logic
2. State (Features)            ← Data storage
1. Storage Adapter             ← Persistence
```

### Layer Communication Rules

✅ **Allowed:**
- UI → Presenter → Service → State → Storage
- Presenter → Rules → User data
- Service → Service (same layer)

❌ **Not Allowed:**
- UI → Service (skip presenter)
- UI → State (skip presenter)
- Service → UI (wrong direction)
- Presenter → Storage (skip state)

### Example: Adding a "Like Post" Feature

**❌ Wrong (skips layers):**
```typescript
// In PostCard.tsx (UI layer)
function PostCard({ post }) {
  const likePost = usePostsStore(state => state.likePost)  // ❌ Direct store access
  
  const handleLike = () => {
    likePost(post.id)  // ❌ UI calling store directly
  }
}
```

**✅ Correct (respects layers):**

```typescript
// 1. Add to service (Layer 3)
// lib/services/post.service.ts
export function processLike(post: Post, userId: string): Post {
  return {
    ...post,
    likes: [...post.likes, userId],
    likeCount: post.likeCount + 1
  }
}

// 2. Add to store (Layer 2)
// features/posts/store.ts
likePost: (postId: number, userId: string) => {
  const posts = get().posts
  const updated = posts.map(p =>
    p.id === postId
      ? postService.processLike(p, userId)
      : p
  )
  set({ posts: updated })
  get().savePosts()
}

// 3. Add to presenter (Layer 5)
// lib/presenters/useHomePresenter.ts
const handleLike = useCallback((postId: number) => {
  if (!user) return
  likePost(postId, user.id)
}, [user, likePost])

return {
  posts: displayPosts,
  onLike: handleLike  // ✅ Expose through presenter
}

// 4. Use in UI (Layer 7)
// components/widgets/PostListWidget.tsx
function PostListWidget({ posts, onLike }) {
  return (
    <div>
      {posts.map(post => (
        <PostCard
          key={post.id}
          post={post}
          onLike={() => onLike(post.id)}  // ✅ Call through presenter
        />
      ))}
    </div>
  )
}
```

---

## ➕ Adding Features

### Feature Checklist

Before starting, ensure you understand:
- [ ] Which layer(s) will be affected
- [ ] Data flow through all layers
- [ ] Permission requirements
- [ ] API endpoints needed (if any)
- [ ] Testing strategy

### Step-by-Step Guide

#### 1. Define Types

**File:** `lib/types.ts`

```typescript
// Add new types at appropriate section
export interface Comment {
  id: string
  postId: number
  authorId: string
  content: string
  createdAt: Date
}
```

#### 2. Add Database Schema (if needed)

**File:** `prisma/schema.prisma`

```prisma
model Comment {
  id        String   @id @default(cuid())
  postId    Int
  post      Post     @relation(fields: [postId], references: [id])
  authorId  String
  author    User     @relation(fields: [authorId], references: [id])
  content   String   @db.Text
  createdAt DateTime @default(now())
  
  @@index([postId])
}
```

```bash
# Create migration
npx prisma migrate dev --name add_comments

# Generate client
npx prisma generate
```

#### 3. Add Business Logic

**File:** `lib/services/comment.service.ts`

```typescript
export function validateComment(content: string): ValidationResult {
  if (content.length < 1) {
    return { isValid: false, errors: { content: 'Comment is required' } }
  }
  if (content.length > 500) {
    return { isValid: false, errors: { content: 'Comment too long' } }
  }
  return { isValid: true, errors: {} }
}

export function formatCommentForDisplay(comment: Comment): any {
  return {
    ...comment,
    formattedDate: formatRelativeTime(comment.createdAt),
    canEdit: false,  // Will be set by presenter based on user
    canDelete: false
  }
}
```

#### 4. Add Rules

**File:** `lib/rules/permissions.rules.ts`

```typescript
// Add to RULES object
'comment:create': {
  condition: (user) => !!user,
  description: 'Any authenticated user can comment'
},
'comment:delete': {
  condition: (user, comment) => 
    user?.role === 'hod' || comment.authorId === user?.id,
  description: 'HOD or comment author can delete'
}
```

#### 5. Update State

**File:** `features/posts/store.ts`

```typescript
interface PostsState {
  // ... existing state
  comments: Record<number, Comment[]>  // postId -> comments
  
  // ... existing actions
  addComment: (comment: Comment) => void
  deleteComment: (commentId: string) => void
}

// In store implementation
addComment: (comment) => {
  const { comments } = get()
  const postComments = comments[comment.postId] || []
  
  set({
    comments: {
      ...comments,
      [comment.postId]: [...postComments, comment]
    }
  })
}
```

#### 6. Create Presenter

**File:** `lib/presenters/usePostDetailPresenter.ts`

```typescript
export function usePostDetailPresenter(postId: number) {
  const user = useAuthStore(state => state.user)
  const post = usePostsStore(state => state.getPostById(postId))
  const comments = usePostsStore(state => state.comments[postId] || [])
  const addComment = usePostsStore(state => state.addComment)
  
  // Check permissions
  const canComment = useMemo(() =>
    permissionsRules.canPerform(user, 'comment:create'),
    [user]
  )
  
  // Format comments
  const displayComments = useMemo(() =>
    comments.map(comment => ({
      ...commentService.formatCommentForDisplay(comment),
      canDelete: permissionsRules.canPerform(user, 'comment:delete', comment)
    })),
    [comments, user]
  )
  
  // Handle submit
  const handleSubmit = useCallback(async (content: string) => {
    const validation = commentService.validateComment(content)
    if (!validation.isValid) {
      return { success: false, errors: validation.errors }
    }
    
    const comment: Comment = {
      id: generateId(),
      postId,
      authorId: user!.id,
      content,
      createdAt: new Date()
    }
    
    addComment(comment)
    return { success: true }
  }, [postId, user, addComment])
  
  return {
    post,
    comments: displayComments,
    canComment,
    handleSubmit
  }
}
```

#### 7. Create UI Components

**File:** `components/widgets/CommentSection.tsx`

```typescript
interface CommentSectionProps {
  comments: any[]
  canComment: boolean
  onSubmit: (content: string) => Promise<any>
}

export function CommentSection({
  comments,
  canComment,
  onSubmit
}: CommentSectionProps) {
  const [content, setContent] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    const result = await onSubmit(content)
    
    if (result.success) {
      setContent('')
      toast.success('Comment added')
    } else {
      toast.error(result.errors.content)
    }
    
    setIsSubmitting(false)
  }
  
  return (
    <div className="space-y-4">
      <h3>Comments ({comments.length})</h3>
      
      {canComment && (
        <form onSubmit={handleSubmit}>
          <Textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Add a comment..."
          />
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Posting...' : 'Post Comment'}
          </Button>
        </form>
      )}
      
      <div className="space-y-2">
        {comments.map(comment => (
          <CommentCard key={comment.id} comment={comment} />
        ))}
      </div>
    </div>
  )
}
```

#### 8. Update Page

**File:** `components/pages/PostDetailPage.tsx`

```typescript
export function PostDetailPage({ postId }: { postId: number }) {
  const vm = usePostDetailPresenter(postId)
  
  return (
    <div className="space-y-6">
      <PostDetail post={vm.post} />
      
      <CommentSection
        comments={vm.comments}
        canComment={vm.canComment}
        onSubmit={vm.handleSubmit}
      />
    </div>
  )
}
```

#### 9. Add API Endpoint (if needed)

**File:** `app/api/comments/route.ts`

```typescript
export async function POST(request: Request) {
  try {
    // Authenticate
    const user = await authenticateRequest(request)
    
    // Parse body
    const body = await request.json()
    
    // Validate
    const validation = commentService.validateComment(body.content)
    if (!validation.isValid) {
      return Response.json(
        { success: false, errors: validation.errors },
        { status: 400 }
      )
    }
    
    // Create comment
    const comment = await db.comment.create({
      data: {
        postId: body.postId,
        authorId: user.id,
        content: body.content
      }
    })
    
    return Response.json({ success: true, data: comment })
  } catch (error) {
    return Response.json(
      { success: false, error: error.message },
      { status: 500 }
    )
  }
}
```

#### 10. Write Tests

See [TESTING.md](./TESTING.md) for details.

```typescript
// lib/services/__tests__/comment.service.test.ts
// lib/presenters/__tests__/usePostDetailPresenter.test.ts
// components/widgets/__tests__/CommentSection.test.tsx
// e2e/comments.spec.ts
```

#### 11. Update Documentation

- [ ] Update API-DOCS.md with new endpoints
- [ ] Update README.md if user-facing change
- [ ] Add JSDoc comments to new functions
- [ ] Update ARCHITECTURE.md if pattern changes

---

## 📏 Coding Standards

### TypeScript

```typescript
// ✅ GOOD
interface UserProfile {
  name: string
  email: string
  age?: number  // Optional with ?
}

function formatUser(user: UserProfile): string {
  return `${user.name} (${user.email})`
}

// ❌ BAD
function formatUser(user: any): any {  // No any!
  return user.name + " (" + user.email + ")"
}
```

### Naming Conventions

```typescript
// Components: PascalCase
export function PostCard() {}

// Functions: camelCase
export function calculateStatistics() {}

// Constants: UPPER_SNAKE_CASE
const MAX_FILE_SIZE = 5 * 1024 * 1024

// Interfaces: PascalCase
interface UserData {}

// Types: PascalCase
type UserRole = 'student' | 'hod'

// Files: kebab-case
// post-card.tsx
// use-post-presenter.ts
// statistics.service.ts
```

### File Organization

```typescript
/**
 * File structure:
 * 1. Imports (external → internal → types)
 * 2. Types/Interfaces
 * 3. Constants
 * 4. Main component/function
 * 5. Helper functions
 * 6. Exports
 */

// 1. Imports
import { useState, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import type { Post } from '@/lib/types'

// 2. Types
interface PostCardProps {
  post: Post
  onDelete?: () => void
}

// 3. Constants
const MAX_TITLE_LENGTH = 200

// 4. Main component
export function PostCard({ post, onDelete }: PostCardProps) {
  // ...
}

// 5. Helper functions
function formatDate(date: Date): string {
  // ...
}
```

### React Best Practices

```typescript
// Use functional components
export function MyComponent() {
  // Hooks at top
  const [state, setState] = useState()
  const data = useData()
  
  // Callbacks
  const handleClick = useCallback(() => {
    // ...
  }, [])
  
  // Memo expensive calculations
  const computed = useMemo(() => {
    return expensiveCalculation(data)
  }, [data])
  
  // Effects last
  useEffect(() => {
    // ...
  }, [])
  
  // Render
  return <div>...</div>
}

// Export at declaration
export function MyComponent() {}

// Not at end
function MyComponent() {}
export { MyComponent }
```

### CSS/Tailwind

```typescript
// ✅ Use Tailwind utilities
<div className="flex items-center gap-3 p-4 bg-white rounded-lg shadow">

// ✅ Use cn() for conditional classes
import { cn } from '@/lib/utils'

<div className={cn(
  "base-classes",
  isActive && "active-classes",
  className  // Allow override
)}>

// ❌ Avoid inline styles
<div style={{ display: 'flex', gap: '12px' }}>  // Use Tailwind instead

// ❌ Avoid custom CSS classes (unless necessary)
<div className="my-custom-class">  // Use Tailwind utilities
```

### Error Handling

```typescript
// ✅ Always handle errors
async function fetchData() {
  try {
    const response = await fetch('/api/data')
    if (!response.ok) {
      throw new Error(`HTTP error: ${response.status}`)
    }
    return await response.json()
  } catch (error) {
    console.error('Failed to fetch:', error)
    toast.error('Failed to load data')
    return null  // Return fallback
  }
}

// ✅ Use error boundaries for UI errors
<ErrorBoundary fallback={<ErrorMessage />}>
  <MyComponent />
</ErrorBoundary>

// ✅ Validate user input
const result = schema.safeParse(input)
if (!result.success) {
  return { errors: result.error.errors }
}
```

---

## 🔀 Git Workflow

### Branch Naming

```bash
# Feature branches
git checkout -b feature/add-comments
git checkout -b feature/user-profiles

# Bug fixes
git checkout -b fix/login-error
git checkout -b fix/image-upload

# Improvements
git checkout -b improve/performance
git checkout -b improve/ui-polish

# Documentation
git checkout -b docs/api-reference
```

### Commit Messages

```bash
# Format: <type>(<scope>): <subject>

# Types: feat, fix, docs, style, refactor, test, chore

# Examples:
git commit -m "feat(comments): add comment section to posts"
git commit -m "fix(auth): handle token expiry correctly"
git commit -m "docs(api): update API documentation"
git commit -m "refactor(services): extract statistics to service"
git commit -m "test(presenter): add tests for home presenter"
git commit -m "chore(deps): update dependencies"

# Bad examples:
git commit -m "updates"  # ❌ Too vague
git commit -m "fixed bug"  # ❌ What bug?
git commit -m "WIP"  # ❌ Don't commit WIP
```

### Pull Request Process

1. **Create Branch**
```bash
git checkout -b feature/add-comments
```

2. **Make Changes**
```bash
# Write code, following architecture rules
# Write tests
# Update documentation
```

3. **Test Everything**
```bash
npm run lint
npm run type-check
npm test
npm run build
```

4. **Commit**
```bash
git add .
git commit -m "feat(comments): add comment section"
```

5. **Push**
```bash
git push origin feature/add-comments
```

6. **Create Pull Request**
- Go to GitHub
- Click "New Pull Request"
- Fill in template (see below)
- Request review

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Changes Made
- Added comment functionality
- Created CommentSection widget
- Updated PostDetailPage
- Added comment service
- Added permission rules

## Testing
- [ ] Unit tests added/updated
- [ ] Integration tests added/updated
- [ ] E2E tests added/updated
- [ ] Manual testing completed

## Screenshots (if UI change)
[Add screenshots]

## Checklist
- [ ] Code follows architecture rules
- [ ] All tests pass
- [ ] Linter passes
- [ ] Type check passes
- [ ] Documentation updated
- [ ] No console.logs
- [ ] Error handling added
- [ ] Loading states handled
```

---

## 🧪 Testing Requirements

### Coverage Requirements

- Minimum 80% overall coverage
- 100% coverage for:
  - Permission rules
  - Validation rules
  - Services (business logic)

### Required Tests

**For New Features:**
- [ ] Unit tests for services
- [ ] Unit tests for rules
- [ ] Integration tests for presenters
- [ ] Component tests for widgets
- [ ] E2E test for main flow

**For Bug Fixes:**
- [ ] Reproduction test (fails before fix)
- [ ] Verification test (passes after fix)
- [ ] Regression test (prevents reoccurrence)

### Test Naming

```typescript
// describe: Component/Function name
// it: What it should do

describe('PostCard', () => {
  it('should render post title', () => {
    // ...
  })
  
  it('should show edit button when canEdit is true', () => {
    // ...
  })
  
  it('should not show edit button when canEdit is false', () => {
    // ...
  })
})
```

---

## 📚 Documentation

### Code Comments

```typescript
/**
 * Calculates user statistics from posts
 * 
 * @param posts - Array of posts to analyze
 * @param userId - ID of user to calculate stats for
 * @returns Statistics object with counts and averages
 * 
 * @example
 * const stats = calculateUserStatistics(allPosts, 'user123')
 * console.log(stats.totalIssuesPosted) // 5
 */
export function calculateUserStatistics(
  posts: Post[],
  userId: string
): UserStatistics {
  // Implementation
}

// Inline comments for complex logic
// Filter posts created in last 7 days
const recentPosts = posts.filter(post => {
  const daysSince = (Date.now() - new Date(post.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  return daysSince <= 7
})
```

### README Updates

Update README when:
- Adding user-facing feature
- Changing setup process
- Adding new commands
- Changing configuration

### API Documentation

Update API-DOCS.md when:
- Adding new endpoint
- Changing request/response format
- Changing authentication
- Adding new error codes

---

## 👀 Review Process

### As Reviewer

**Check:**
- [ ] Follows architecture rules
- [ ] No layer boundaries violated
- [ ] Code is readable and maintainable
- [ ] Tests are comprehensive
- [ ] No console.logs
- [ ] Error handling present
- [ ] Loading states handled
- [ ] Documentation updated
- [ ] No hardcoded values
- [ ] Types are correct

**Provide:**
- Constructive feedback
- Specific suggestions
- Praise for good work
- Links to documentation if needed

**Example Review:**
```markdown
Great work on adding comments! A few suggestions:

1. In `CommentSection.tsx` line 45, consider extracting the validation logic to the service layer for consistency with our architecture.

2. The `handleSubmit` function could use error handling for the API call:
```typescript
try {
  const result = await onSubmit(content)
  // ...
} catch (error) {
  toast.error('Failed to post comment')
}
```

3. Love the comprehensive tests! 💯

Once these are addressed, I'll approve.
```

### As Author

**Respond to:**
- All comments (even if just "Fixed")
- Questions with answers
- Suggestions with "Done" or explanation

**Don't:**
- Take feedback personally
- Argue without reason
- Ignore comments
- Force merge without approval

---

## ✅ Checklist Before Submitting

### Code Quality
- [ ] Follows architecture rules (no layer skipping)
- [ ] TypeScript with no `any` types
- [ ] All imports use path aliases (`@/...`)
- [ ] No console.logs
- [ ] No commented-out code
- [ ] No hardcoded values (use config/env)

### Testing
- [ ] All tests pass (`npm test`)
- [ ] Linter passes (`npm run lint`)
- [ ] Type check passes (`npm run type-check`)
- [ ] Build succeeds (`npm run build`)
- [ ] Coverage meets requirements

### Documentation
- [ ] JSDoc on all public functions
- [ ] README updated (if needed)
- [ ] API docs updated (if API changes)
- [ ] Architecture docs updated (if pattern changes)

### Git
- [ ] Meaningful commit messages
- [ ] Branch named correctly
- [ ] PR description filled out
- [ ] No merge conflicts

---

## 🎓 Learning Resources

### Architecture
- Read [ARCHITECTURE.md](./ARCHITECTURE.md)
- Study existing code in similar layer
- Ask questions in discussions

### Next.js & React
- [Next.js Docs](https://nextjs.org/docs)
- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)

### Our Patterns
- Study `lib/presenters/` for presenter pattern
- Study `lib/services/` for service pattern
- Study `lib/rules/` for rules engine pattern

---

## 💬 Communication

### Questions
- Check existing documentation first
- Search closed issues/PRs
- Ask in GitHub Discussions
- Tag relevant maintainers

### Reporting Bugs
- Use issue template
- Provide reproduction steps
- Include error messages
- Share relevant code

### Proposing Features
- Open discussion first (not PR)
- Explain use case
- Consider alternatives
- Wait for feedback

---

## 🙏 Code of Conduct

- Be respectful and professional
- Welcome newcomers
- Assume good intentions
- Focus on code, not people
- Keep discussions on-topic

---

**Thank you for contributing to Cascade! 🎉**

