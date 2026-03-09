# 📝 Implementation Plan

Complete step-by-step guide for implementing the Cascade refactored architecture. Follow this order to build from foundation to UI.

---

## 📊 Implementation Overview

**Total Estimated Time:** 4-6 weeks (with AI assistance)
**Files to Create:** 57 files
**Order:** Bottom-up (Foundation → Logic → UI)

---

## Phase 1: Foundation (Week 1)

### Step 1: Core Types and Configuration

**Priority:** CRITICAL - Everything depends on this

#### 1.1 Types (`lib/types.ts`)
**Estimated Time:** 2-3 hours

**What to Define:**
```typescript
// User types
- UserRole type
- User interface
- AuthUser interface

// Post types
- IssueStatus type
- IssuePriority type
- Post interface
- CreatePostData interface
- UpdatePostData interface

// Statistics types
- PostStatistics interface
- UserStatistics interface

// API types
- ApiResponse<T> interface
- PaginatedResponse<T> interface

// Storage types
- StorageAdapter interface

// UI types
- ToastOptions interface
- DialogState interface
- LoadingState interface

// Form types
- FormErrors interface
- ValidationResult interface

// Utility types
- Optional<T, K> type
- DeepPartial<T> type
```

**Implementation Checklist:**
- [ ] Copy from Cascade/lib/types.ts
- [ ] Review all types
- [ ] Add missing types for new architecture
- [ ] Add JSDoc comments for each type
- [ ] Export all types

---

#### 1.2 Configuration (`lib/config.ts`)
**Estimated Time:** 1 hour

**What to Define:**
```typescript
// App config
- appName
- appUrl
- environment

// Storage config
- mode ('local' | 'api')
- apiUrl

// Auth config
- tokenExpiry
- sessionTimeout

// File upload config
- maxFileSize
- allowedFileTypes
- imageQuality

// Feature flags
- enableNotifications
- enableAnalytics
- enableWebhooks

// Helper functions
- isLocal
- isDevelopment
- isProduction
```

**Implementation Checklist:**
- [ ] Define all config constants
- [ ] Add environment variable reading
- [ ] Add type-safe config object
- [ ] Export helper functions
- [ ] Document each config option

---

#### 1.3 Utilities (`lib/utils.ts`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
// String utilities
- cn() - classname merger (from clsx)
- generateId() - unique ID generator
- slugify() - URL-safe strings

// Date utilities
- formatDate()
- formatRelativeTime()
- isToday()
- isThisWeek()

// Data utilities
- groupBy()
- sortBy()
- filterByKeys()

// Validation utilities
- isEmail()
- isValidPassword()
- isValidUrl()

// Format utilities
- truncate()
- capitalize()
- getInitials()
```

**Implementation Checklist:**
- [ ] Copy existing utilities from Cascade
- [ ] Add new utilities for architecture
- [ ] Add unit tests for each utility
- [ ] Add JSDoc comments
- [ ] Export all utilities

---

### Step 2: Storage Layer

**Priority:** CRITICAL - Required for data persistence

#### 2.1 Storage Interface (`lib/storage/index.ts`)
**Estimated Time:** 30 minutes

**What to Implement:**
```typescript
- getStorageAdapter() function
- storage export (singleton)
- Mode detection logic
- Console logging for debugging
```

**Implementation Checklist:**
- [ ] Define storage factory
- [ ] Check environment for mode
- [ ] Return correct adapter
- [ ] Add initialization logging

---

#### 2.2 Local Storage Adapter (`lib/storage/local-storage-adapter.ts`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
class LocalStorageAdapter implements StorageAdapter {
  async get<T>(key: string): Promise<T | null>
  async set<T>(key: string, value: T): Promise<void>
  async remove(key: string): Promise<void>
  async clear(): Promise<void>
  
  // Additional helpers
  private serialize(data: any): string
  private deserialize(data: string): any
  private checkStorageSpace(): void
}
```

**Implementation Checklist:**
- [ ] Copy from Cascade/lib/storage/local-storage-adapter.ts
- [ ] Add error handling
- [ ] Add storage space checks
- [ ] Add compression warnings
- [ ] Test all methods

---

#### 2.3 API Storage Adapter (`lib/storage/api-storage-adapter.ts`)
**Estimated Time:** 3 hours

**What to Implement:**
```typescript
class ApiStorageAdapter implements StorageAdapter {
  private baseUrl: string
  private token: string | null
  
  async get<T>(key: string): Promise<T | null>
  async set<T>(key: string, value: T): Promise<void>
  async remove(key: string): Promise<void>
  async clear(): Promise<void>
  
  // HTTP helpers
  private async fetch(endpoint: string, options?: RequestInit)
  private getHeaders(): Headers
  private handleError(error: any): never
}
```

**Implementation Checklist:**
- [ ] Create class structure
- [ ] Implement HTTP methods (GET, POST, PUT, DELETE)
- [ ] Add authentication headers
- [ ] Add retry logic
- [ ] Add error handling
- [ ] Add request/response logging

---

## Phase 2: State Management (Week 1-2)

### Step 3: Feature Stores

**Priority:** HIGH - Core data management

#### 3.1 Auth Store (`features/auth/store.ts`)
**Estimated Time:** 3 hours

**What to Implement:**
```typescript
interface AuthState {
  // State
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  initialized: boolean
  
  // Actions (SIMPLIFIED - data only)
  setUser: (user: AuthUser | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setAuthenticated: (authenticated: boolean) => void
  reset: () => void
  
  // Async actions
  loadUser: () => Promise<void>
  saveUser: (user: AuthUser) => Promise<void>
  clearUser: () => Promise<void>
}
```

**Key Changes from Old Architecture:**
- ❌ Remove business logic (moved to services)
- ❌ Remove permission checks (moved to rules)
- ✅ Keep only data management
- ✅ Keep storage sync

**Implementation Checklist:**
- [ ] Create Zustand store
- [ ] Add state properties
- [ ] Add simple setters
- [ ] Add storage sync actions
- [ ] Remove business logic
- [ ] Test all actions

---

#### 3.2 Posts Store (`features/posts/store.ts`)
**Estimated Time:** 4 hours

**What to Implement:**
```typescript
interface PostsState {
  // State
  posts: Post[]
  resolvedPosts: Post[]
  isLoading: boolean
  error: string | null
  selectedPostId: number | null
  
  // Actions (SIMPLIFIED - data only)
  setPosts: (posts: Post[]) => void
  setResolvedPosts: (posts: Post[]) => void
  addPost: (post: Post) => void
  updatePost: (id: number, data: Partial<Post>) => void
  removePost: (id: number) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setSelectedPost: (id: number | null) => void
  
  // Async actions
  loadPosts: () => Promise<void>
  savePosts: () => Promise<void>
  
  // Simple getters (no logic)
  getPostById: (id: number) => Post | undefined
  getAllPosts: () => Post[]
}
```

**Key Changes:**
- ❌ Remove statistics calculation (moved to service)
- ❌ Remove filtering logic (moved to presenters)
- ❌ Remove business rules (moved to rules)
- ✅ Keep only CRUD operations
- ✅ Keep storage sync

**Implementation Checklist:**
- [ ] Create Zustand store
- [ ] Add state properties
- [ ] Add CRUD actions
- [ ] Add storage sync
- [ ] Remove business logic
- [ ] Test all operations

---

#### 3.3 Feature Exports (`features/*/index.ts`)
**Estimated Time:** 30 minutes each

**What to Export:**
```typescript
// features/auth/index.ts
export { useAuthStore } from './store'
export type { AuthState } from './store'

// features/posts/index.ts
export { usePostsStore } from './store'
export type { PostsState } from './store'
```

**Implementation Checklist:**
- [ ] Create index files
- [ ] Export stores
- [ ] Export types
- [ ] Test imports from other files

---

## Phase 3: Business Logic (Week 2)

### Step 4: Services Layer

**Priority:** HIGH - Core business logic

#### 4.1 Statistics Service (`lib/services/statistics.service.ts`)
**Estimated Time:** 3 hours

**What to Implement:**
```typescript
// Calculate user statistics
export function calculateUserStatistics(
  posts: Post[],
  userId: string
): UserStatistics

// Calculate overall statistics
export function calculatePostStatistics(
  posts: Post[],
  resolvedPosts: Post[]
): PostStatistics

// Calculate time-based stats
export function calculateResolvedToday(posts: Post[]): number
export function calculateResolvedThisWeek(posts: Post[]): number

// Calculate averages
export function calculateAverageResolveTime(posts: Post[]): number

// Group statistics
export function calculateStatsByStatus(posts: Post[]): Record<IssueStatus, number>
export function calculateStatsByPriority(posts: Post[]): Record<IssuePriority, number>
```

**Implementation Checklist:**
- [ ] Extract logic from posts store
- [ ] Create pure functions (input → output)
- [ ] Add parameter validation
- [ ] Add error handling
- [ ] Add JSDoc comments
- [ ] Write unit tests

---

#### 4.2 Post Service (`lib/services/post.service.ts`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
// Post processing
export function processPostData(data: CreatePostData, user: AuthUser): Post

// Post filtering
export function filterPostsByStatus(posts: Post[], status: IssueStatus): Post[]
export function filterPostsByUser(posts: Post[], userId: string): Post[]
export function filterPostsByDateRange(posts: Post[], start: Date, end: Date): Post[]

// Post sorting
export function sortPostsByDate(posts: Post[], order: 'asc' | 'desc'): Post[]
export function sortPostsByPriority(posts: Post[]): Post[]

// Post validation
export function validatePostData(data: CreatePostData): ValidationResult

// Post transformation
export function transformPostForDisplay(post: Post): any
export function transformPostsForExport(posts: Post[]): any[]
```

**Implementation Checklist:**
- [ ] Create pure functions
- [ ] Add filtering logic
- [ ] Add sorting logic
- [ ] Add transformation logic
- [ ] Add JSDoc comments
- [ ] Write unit tests

---

#### 4.3 User Service (`lib/services/user.service.ts`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
// User data processing
export function processUserData(data: any): User

// User formatting
export function formatUserForDisplay(user: User): any
export function getUserInitials(name: string): string
export function getUserRoleLabel(role: UserRole): string

// User validation
export function validateUserData(data: any): ValidationResult

// User queries
export function findUsersByRole(users: User[], role: UserRole): User[]
export function findUsersByDepartment(users: User[], dept: string): User[]
```

**Implementation Checklist:**
- [ ] Create pure functions
- [ ] Add formatting logic
- [ ] Add validation logic
- [ ] Add query helpers
- [ ] Add JSDoc comments
- [ ] Write unit tests

---

### Step 5: Rules Engine

**Priority:** HIGH - Decision making

#### 5.1 Permissions Rules (`lib/rules/permissions.rules.ts`)
**Estimated Time:** 3 hours

**What to Implement:**
```typescript
// Permission checker
export function canPerform(
  user: User | null,
  action: string,
  resource?: any
): boolean

// Rule definitions
const RULES: Record<string, PermissionRule> = {
  'post:create': {
    condition: (user) => !!user,
    description: 'Any authenticated user can create posts'
  },
  'post:edit': {
    condition: (user, post) => 
      user?.role === 'hod' || 
      user?.role === 'department' || 
      post.authorId === user?.id,
    description: 'HOD, department, or post author can edit'
  },
  'post:delete': {
    condition: (user, post) => 
      user?.role === 'hod' || 
      post.authorId === user?.id,
    description: 'HOD or post author can delete'
  },
  'post:changeStatus': {
    condition: (user) => 
      user?.role === 'hod' || 
      user?.role === 'department',
    description: 'HOD or department can change status'
  },
  'user:viewAll': {
    condition: (user) => 
      user?.role === 'hod' || 
      user?.role === 'department',
    description: 'HOD or department can view all users'
  },
  'analytics:view': {
    condition: (user) => user?.role === 'hod',
    description: 'Only HOD can view analytics'
  }
}

// Batch permission check
export function canPerformMany(
  user: User | null,
  actions: string[],
  resource?: any
): Record<string, boolean>

// Get available actions
export function getAvailableActions(
  user: User | null,
  resourceType: string
): string[]
```

**Implementation Checklist:**
- [ ] Define all permission rules
- [ ] Implement canPerform function
- [ ] Add role-based checks
- [ ] Add resource-based checks
- [ ] Add JSDoc for each rule
- [ ] Write unit tests for all rules

---

#### 5.2 Validation Rules (`lib/rules/validation.rules.ts`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
// Validation functions
export function validatePost(data: CreatePostData): ValidationResult
export function validateUser(data: any): ValidationResult
export function validateEmail(email: string): boolean
export function validatePassword(password: string): ValidationResult
export function validateRoomNumber(room: string): ValidationResult

// Validation rules
const POST_RULES = {
  title: {
    minLength: 5,
    maxLength: 200,
    required: true
  },
  description: {
    minLength: 10,
    maxLength: 2000,
    required: true
  },
  roomNumber: {
    pattern: /^[A-Z]?\d{3}[A-Z]?$/,
    required: false
  }
}

// Custom validators
export function createValidator(rules: any): (data: any) => ValidationResult
```

**Implementation Checklist:**
- [ ] Define validation rules
- [ ] Implement validation functions
- [ ] Add error messages
- [ ] Add custom validators
- [ ] Add JSDoc comments
- [ ] Write unit tests

---

#### 5.3 Display Rules (`lib/rules/display.rules.ts`)
**Estimated Time:** 1 hour

**What to Implement:**
```typescript
// UI visibility rules
export function shouldShowElement(
  user: User | null,
  elementId: string,
  context?: any
): boolean

// Display rule definitions
const DISPLAY_RULES: Record<string, DisplayRule> = {
  'createPostButton': {
    condition: (user) => !!user,
    description: 'Show create button for authenticated users'
  },
  'deleteButton': {
    condition: (user, post) => 
      user?.role === 'hod' || post.authorId === user?.id,
    description: 'Show delete button for HOD or author'
  },
  'statusSelector': {
    condition: (user) => 
      user?.role === 'hod' || user?.role === 'department',
    description: 'Show status selector for HOD or department'
  },
  'analyticsTab': {
    condition: (user) => user?.role === 'hod',
    description: 'Show analytics tab only for HOD'
  }
}

// Batch display check
export function getVisibleElements(
  user: User | null,
  elementIds: string[],
  context?: any
): string[]
```

**Implementation Checklist:**
- [ ] Define display rules
- [ ] Implement shouldShowElement
- [ ] Add context support
- [ ] Add JSDoc comments
- [ ] Write unit tests

---

### Step 6: Registry System

**Priority:** MEDIUM - Configuration

#### 6.1 Navigation Registry (`lib/registry/navigation.registry.ts`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
interface ViewDefinition {
  id: string
  label: string
  icon: any // Lucide icon
  component: React.ComponentType
  path: string
  roles: UserRole[]
  order: number
  showInNav: boolean
}

// View definitions
const VIEWS: ViewDefinition[] = [
  {
    id: 'home',
    label: 'Home',
    icon: Home,
    component: HomePage,
    path: '/',
    roles: ['student', 'hod', 'department'],
    order: 1,
    showInNav: true
  },
  {
    id: 'create',
    label: 'Report Issue',
    icon: Plus,
    component: CreatePostPage,
    path: '/create',
    roles: ['student', 'hod', 'department'],
    order: 2,
    showInNav: true
  },
  {
    id: 'myIssues',
    label: 'My Issues',
    icon: User,
    component: MyIssuesPage,
    path: '/my-issues',
    roles: ['student', 'hod', 'department'],
    order: 3,
    showInNav: true
  },
  {
    id: 'resolved',
    label: 'Resolved',
    icon: CheckCircle,
    component: ResolvedPage,
    path: '/resolved',
    roles: ['student', 'hod', 'department'],
    order: 4,
    showInNav: true
  },
  {
    id: 'account',
    label: 'Account',
    icon: Settings,
    component: AccountPage,
    path: '/account',
    roles: ['student', 'hod', 'department'],
    order: 5,
    showInNav: true
  }
]

// Registry functions
export function getView(id: string): ViewDefinition | undefined
export function getAllViews(): ViewDefinition[]
export function getViewsForRole(role: UserRole): ViewDefinition[]
export function getNavigationItems(role: UserRole): ViewDefinition[]
export function getViewByPath(path: string): ViewDefinition | undefined
```

**Implementation Checklist:**
- [ ] Define all views
- [ ] Add icons
- [ ] Add role restrictions
- [ ] Implement getter functions
- [ ] Add JSDoc comments
- [ ] Test all functions

---

#### 6.2 Fields Registry (`lib/registry/fields.registry.ts`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
interface FieldDefinition {
  id: string
  label: string
  type: 'text' | 'textarea' | 'select' | 'number' | 'date' | 'file'
  placeholder?: string
  required: boolean
  validation?: any
  options?: Array<{ label: string; value: any }>
  defaultValue?: any
  helpText?: string
}

// Form field definitions
const POST_FIELDS: FieldDefinition[] = [
  {
    id: 'title',
    label: 'Issue Title',
    type: 'text',
    placeholder: 'Brief description of the issue',
    required: true,
    validation: z.string().min(5).max(200),
    helpText: 'Minimum 5 characters'
  },
  {
    id: 'description',
    label: 'Description',
    type: 'textarea',
    placeholder: 'Detailed explanation',
    required: true,
    validation: z.string().min(10),
    helpText: 'Provide as much detail as possible'
  },
  {
    id: 'roomNumber',
    label: 'Room Number',
    type: 'text',
    placeholder: 'e.g., 301A',
    required: false,
    validation: z.string().optional()
  },
  {
    id: 'images',
    label: 'Images',
    type: 'file',
    required: false,
    helpText: 'Upload up to 3 images (max 5MB each)'
  }
]

// Registry functions
export function getFormFields(formId: string): FieldDefinition[]
export function getFieldDefinition(formId: string, fieldId: string): FieldDefinition | undefined
export function validateFormData(formId: string, data: any): ValidationResult
```

**Implementation Checklist:**
- [ ] Define all form fields
- [ ] Add validation schemas
- [ ] Implement getter functions
- [ ] Add JSDoc comments
- [ ] Test field retrieval

---

## Phase 4: UI Logic (Week 3)

### Step 7: Schemas (Zod Validation)

**Priority:** MEDIUM - Type-safe validation

#### 7.1 Post Schema (`lib/schemas/post.schema.ts`)
**Estimated Time:** 1 hour

**What to Implement:**
```typescript
import { z } from 'zod'

// Create post schema
export const createPostSchema = z.object({
  title: z.string()
    .min(5, 'Title must be at least 5 characters')
    .max(200, 'Title must be less than 200 characters'),
  description: z.string()
    .min(10, 'Description must be at least 10 characters')
    .max(2000, 'Description must be less than 2000 characters'),
  roomNumber: z.string()
    .regex(/^[A-Z]?\d{3}[A-Z]?$/, 'Invalid room number format')
    .optional(),
  images: z.array(z.instanceof(File))
    .max(3, 'Maximum 3 images allowed')
    .optional()
})

// Update post schema
export const updatePostSchema = z.object({
  status: z.enum(['posted', 'working', 'resolved']).optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  assignedTo: z.string().optional()
})

// Type inference
export type CreatePostInput = z.infer<typeof createPostSchema>
export type UpdatePostInput = z.infer<typeof updatePostSchema>
```

**Implementation Checklist:**
- [ ] Install Zod
- [ ] Create schemas
- [ ] Add validation rules
- [ ] Add error messages
- [ ] Export types
- [ ] Test validation

---

#### 7.2 User Schema (`lib/schemas/user.schema.ts`)
**Estimated Time:** 1 hour

**What to Implement:**
```typescript
// Login schema
export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters')
})

// Register schema
export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain uppercase letter')
    .regex(/[a-z]/, 'Must contain lowercase letter')
    .regex(/[0-9]/, 'Must contain number'),
  role: z.enum(['student', 'hod', 'department']),
  department: z.string().optional()
})

// Update user schema
export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  department: z.string().optional()
})

// Type inference
export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type UpdateUserInput = z.infer<typeof updateUserSchema>
```

**Implementation Checklist:**
- [ ] Create schemas
- [ ] Add validation rules
- [ ] Add password strength checks
- [ ] Export types
- [ ] Test validation

---

### Step 8: Presenters (UI Coordinators)

**Priority:** HIGH - Bridges logic and UI

#### 8.1 Home Presenter (`lib/presenters/useHomePresenter.ts`)
**Estimated Time:** 3 hours

**What to Implement:**
```typescript
export function useHomePresenter() {
  // Get data from stores
  const user = useAuthStore(state => state.user)
  const posts = usePostsStore(state => state.posts)
  const isLoading = usePostsStore(state => state.isLoading)
  
  // Calculate statistics
  const stats = useMemo(() => 
    statisticsService.calculatePostStatistics(posts, []),
    [posts]
  )
  
  // Check permissions
  const canCreatePost = useMemo(() => 
    permissionsRules.canPerform(user, 'post:create'),
    [user]
  )
  
  // Filter and sort
  const [filter, setFilter] = useState<IssueStatus | 'all'>('all')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  
  const filteredPosts = useMemo(() => {
    let result = posts
    
    if (filter !== 'all') {
      result = postService.filterPostsByStatus(result, filter)
    }
    
    return postService.sortPostsByDate(result, sortOrder)
  }, [posts, filter, sortOrder])
  
  // Format for display
  const displayPosts = useMemo(() =>
    filteredPosts.map(post => ({
      ...post,
      formattedDate: formatRelativeTime(post.createdAt),
      canEdit: permissionsRules.canPerform(user, 'post:edit', post),
      canDelete: permissionsRules.canPerform(user, 'post:delete', post)
    })),
    [filteredPosts, user]
  )
  
  // Return view model
  return {
    posts: displayPosts,
    stats,
    isLoading,
    canCreatePost,
    filter,
    setFilter,
    sortOrder,
    setSortOrder
  }
}
```

**Implementation Checklist:**
- [ ] Get data from stores
- [ ] Call services for calculations
- [ ] Check permissions
- [ ] Add filtering logic
- [ ] Add sorting logic
- [ ] Format for display
- [ ] Return complete view model
- [ ] Add JSDoc comments

---

#### 8.2 Account Presenter (`lib/presenters/useAccountPresenter.ts`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
export function useAccountPresenter() {
  // Get data
  const user = useAuthStore(state => state.user)
  const allPosts = usePostsStore(state => [...state.posts, ...state.resolvedPosts])
  
  // Calculate user-specific stats
  const stats = useMemo(() => 
    user ? statisticsService.calculateUserStatistics(allPosts, user.id) : null,
    [allPosts, user]
  )
  
  // Check permissions
  const canEditProfile = useMemo(() =>
    permissionsRules.canPerform(user, 'profile:edit'),
    [user]
  )
  
  // Format display data
  const displayUser = useMemo(() => {
    if (!user) return null
    
    return {
      name: user.name,
      email: user.email,
      role: userService.getUserRoleLabel(user.role),
      department: user.department,
      initials: userService.getUserInitials(user.name),
      memberSince: formatDate(user.createdAt),
      avatar: user.avatar
    }
  }, [user])
  
  // Define widgets layout
  const widgets = useMemo(() => [
    {
      id: 'profile',
      component: 'ProfileWidget',
      props: { user: displayUser, canEdit: canEditProfile }
    },
    {
      id: 'statistics',
      component: 'StatisticsWidget',
      props: { stats }
    },
    {
      id: 'systemInfo',
      component: 'SystemInfoWidget',
      props: { version: '1.0.0', mode: config.storage.mode }
    }
  ], [displayUser, canEditProfile, stats])
  
  return {
    user: displayUser,
    stats,
    canEditProfile,
    widgets,
    isLoading: !user
  }
}
```

**Implementation Checklist:**
- [ ] Get user and posts data
- [ ] Calculate statistics
- [ ] Check permissions
- [ ] Format user data
- [ ] Define widget layout
- [ ] Return view model

---

#### 8.3 Create Post Presenter (`lib/presenters/useCreatePostPresenter.ts`)
**Estimated Time:** 3 hours

**What to Implement:**
```typescript
export function useCreatePostPresenter() {
  // Get stores
  const user = useAuthStore(state => state.user)
  const createPost = usePostsStore(state => state.addPost)
  const savePosts = usePostsStore(state => state.savePosts)
  
  // Form state
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  
  // Get form fields from registry
  const fields = useMemo(() => 
    fieldsRegistry.getFormFields('createPost'),
    []
  )
  
  // Check permission
  const canCreate = useMemo(() =>
    permissionsRules.canPerform(user, 'post:create'),
    [user]
  )
  
  // Validate form
  const validateForm = useCallback((data: CreatePostData) => {
    const result = createPostSchema.safeParse(data)
    
    if (!result.success) {
      const errors: FormErrors = {}
      result.error.errors.forEach(err => {
        errors[err.path[0]] = err.message
      })
      return { isValid: false, errors }
    }
    
    return { isValid: true, errors: {} }
  }, [])
  
  // Handle submit
  const handleSubmit = useCallback(async (data: CreatePostData) => {
    if (!user) throw new Error('Not authenticated')
    
    setIsSubmitting(true)
    setErrors({})
    
    try {
      // Validate
      const validation = validateForm(data)
      if (!validation.isValid) {
        setErrors(validation.errors)
        return { success: false, errors: validation.errors }
      }
      
      // Process data
      const post = postService.processPostData(data, user)
      
      // Save
      createPost(post)
      await savePosts()
      
      return { success: true }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to create post'
      setErrors({ submit: message })
      return { success: false, errors: { submit: message } }
    } finally {
      setIsSubmitting(false)
    }
  }, [user, createPost, savePosts, validateForm])
  
  return {
    fields,
    canCreate,
    isSubmitting,
    errors,
    handleSubmit,
    validateForm
  }
}
```

**Implementation Checklist:**
- [ ] Get user from store
- [ ] Get form fields from registry
- [ ] Add form validation
- [ ] Add submit handler
- [ ] Add error handling
- [ ] Return view model

---

#### 8.4 My Issues Presenter (`lib/presenters/useMyIssuesPresenter.ts`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
export function useMyIssuesPresenter() {
  // Get data
  const user = useAuthStore(state => state.user)
  const allPosts = usePostsStore(state => state.posts)
  
  // Filter user's posts
  const userPosts = useMemo(() => 
    user ? postService.filterPostsByUser(allPosts, user.id) : [],
    [allPosts, user]
  )
  
  // Calculate stats
  const stats = useMemo(() => 
    statisticsService.calculateUserStatistics(userPosts, user?.id || ''),
    [userPosts, user]
  )
  
  // Group by status
  const [activeTab, setActiveTab] = useState<IssueStatus | 'all'>('all')
  
  const groupedPosts = useMemo(() => ({
    all: userPosts,
    posted: postService.filterPostsByStatus(userPosts, 'posted'),
    working: postService.filterPostsByStatus(userPosts, 'working'),
    resolved: postService.filterPostsByStatus(userPosts, 'resolved')
  }), [userPosts])
  
  const displayPosts = useMemo(() => {
    const posts = activeTab === 'all' ? groupedPosts.all : groupedPosts[activeTab]
    
    return posts.map(post => ({
      ...post,
      formattedDate: formatRelativeTime(post.createdAt),
      canEdit: permissionsRules.canPerform(user, 'post:edit', post),
      canDelete: permissionsRules.canPerform(user, 'post:delete', post)
    }))
  }, [groupedPosts, activeTab, user])
  
  return {
    posts: displayPosts,
    stats,
    activeTab,
    setActiveTab,
    tabCounts: {
      all: groupedPosts.all.length,
      posted: groupedPosts.posted.length,
      working: groupedPosts.working.length,
      resolved: groupedPosts.resolved.length
    }
  }
}
```

**Implementation Checklist:**
- [ ] Get user posts
- [ ] Calculate stats
- [ ] Add tab filtering
- [ ] Format display
- [ ] Check permissions
- [ ] Return view model

---

#### 8.5 Resolved Presenter (`lib/presenters/useResolvedPresenter.ts`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
export function useResolvedPresenter() {
  // Get data
  const user = useAuthStore(state => state.user)
  const resolvedPosts = usePostsStore(state => state.resolvedPosts)
  
  // Filter by time period
  const [timePeriod, setTimePeriod] = useState<'today' | 'week' | 'month' | 'all'>('all')
  
  const filteredPosts = useMemo(() => {
    let result = resolvedPosts
    
    switch (timePeriod) {
      case 'today':
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        result = postService.filterPostsByDateRange(result, today, new Date())
        break
      case 'week':
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
        result = postService.filterPostsByDateRange(result, weekAgo, new Date())
        break
      case 'month':
        const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
        result = postService.filterPostsByDateRange(result, monthAgo, new Date())
        break
    }
    
    return postService.sortPostsByDate(result, 'desc')
  }, [resolvedPosts, timePeriod])
  
  // Calculate stats
  const stats = useMemo(() => ({
    total: resolvedPosts.length,
    today: statisticsService.calculateResolvedToday(resolvedPosts),
    week: statisticsService.calculateResolvedThisWeek(resolvedPosts),
    avgResolveTime: statisticsService.calculateAverageResolveTime(resolvedPosts)
  }), [resolvedPosts])
  
  // Format display
  const displayPosts = useMemo(() =>
    filteredPosts.map(post => ({
      ...post,
      resolvedDate: formatRelativeTime(post.resolvedAt!),
      resolveTime: calculateResolveTime(post.createdAt, post.resolvedAt!),
      deletionDate: post.deletionDeadline ? formatDate(post.deletionDeadline) : null
    })),
    [filteredPosts]
  )
  
  return {
    posts: displayPosts,
    stats,
    timePeriod,
    setTimePeriod,
    isEmpty: resolvedPosts.length === 0
  }
}

function calculateResolveTime(created: Date, resolved: Date): string {
  const hours = Math.floor((new Date(resolved).getTime() - new Date(created).getTime()) / (1000 * 60 * 60))
  if (hours < 24) return `${hours}h`
  return `${Math.floor(hours / 24)}d`
}
```

**Implementation Checklist:**
- [ ] Get resolved posts
- [ ] Add time filtering
- [ ] Calculate stats
- [ ] Format display
- [ ] Return view model

---

## Phase 5: UI Components (Week 4)

### Step 9: Base UI Components

**Priority:** MEDIUM - Foundation for all UI

#### 9.1 Copy from Shadcn/UI
**Estimated Time:** 2 hours

**Components to Copy:**
- [ ] `button.tsx` - Button component
- [ ] `card.tsx` - Card component
- [ ] `input.tsx` - Input component
- [ ] `textarea.tsx` - Textarea component
- [ ] `badge.tsx` - Badge component
- [ ] `avatar.tsx` - Avatar component
- [ ] `dialog.tsx` - Dialog/Modal component
- [ ] `dropdown-menu.tsx` - Dropdown menu
- [ ] `separator.tsx` - Separator line
- [ ] `label.tsx` - Form label
- [ ] `toast.tsx` - Toast notification

**Source:** Copy from Cascade/components/ui/ or install from shadcn/ui

---

### Step 10: Shared Components

**Priority:** MEDIUM - Reusable components

#### 10.1 Widget Renderer (`components/shared/WidgetRenderer.tsx`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
interface Widget {
  id: string
  component: string // Component name
  props: any
}

interface WidgetRendererProps {
  widgets: Widget[]
  className?: string
}

const WIDGET_MAP = {
  ProfileWidget,
  StatisticsWidget,
  PostListWidget,
  PostFormWidget,
  SystemInfoWidget
}

export function WidgetRenderer({ widgets, className }: WidgetRendererProps) {
  return (
    <div className={cn('space-y-6', className)}>
      {widgets.map(widget => {
        const Component = WIDGET_MAP[widget.component]
        if (!Component) return null
        
        return (
          <Component
            key={widget.id}
            {...widget.props}
          />
        )
      })}
    </div>
  )
}
```

**Implementation Checklist:**
- [ ] Create widget map
- [ ] Implement renderer
- [ ] Add error boundaries
- [ ] Add loading states
- [ ] Test with different widgets

---

#### 10.2 Post Card (`components/shared/PostCard.tsx`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
interface PostCardProps {
  post: Post
  canEdit?: boolean
  canDelete?: boolean
  onStatusChange?: (status: IssueStatus) => void
  onDelete?: () => void
}

export function PostCard({
  post,
  canEdit,
  canDelete,
  onStatusChange,
  onDelete
}: PostCardProps) {
  // Render post with actions
  // Include: title, description, status badge, room number, images, actions
}
```

**Implementation Checklist:**
- [ ] Copy from Cascade if exists
- [ ] Add permission-based actions
- [ ] Add status change handler
- [ ] Add delete handler
- [ ] Add image gallery
- [ ] Style with Tailwind

---

#### 10.3 Status Badge (`components/shared/StatusBadge.tsx`)
**Estimated Time:** 30 minutes

**What to Implement:**
```typescript
interface StatusBadgeProps {
  status: IssueStatus
  className?: string
}

const STATUS_CONFIG = {
  posted: { label: 'Posted', color: 'bg-blue-500' },
  working: { label: 'Working', color: 'bg-amber-500' },
  resolved: { label: 'Resolved', color: 'bg-green-500' }
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status]
  return (
    <Badge className={cn(config.color, className)}>
      {config.label}
    </Badge>
  )
}
```

**Implementation Checklist:**
- [ ] Define status colors
- [ ] Create badge component
- [ ] Add variants
- [ ] Style consistently

---

### Step 11: Widgets (Dumb Components)

**Priority:** MEDIUM - Pure UI components

#### 11.1 Profile Widget (`components/widgets/ProfileWidget.tsx`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
interface ProfileWidgetProps {
  user: {
    name: string
    email: string
    role: string
    department?: string
    initials: string
    memberSince: string
    avatar?: string
  }
  canEdit: boolean
  onEdit?: () => void
}

export function ProfileWidget({ user, canEdit, onEdit }: ProfileWidgetProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <Avatar className="w-20 h-20">
            <AvatarImage src={user.avatar} />
            <AvatarFallback>{user.initials}</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="text-2xl font-bold">{user.name}</h2>
            <Badge>{user.role}</Badge>
          </div>
        </div>
        
        <Separator className="my-4" />
        
        <div className="space-y-3">
          <InfoRow icon={Mail} label="Email" value={user.email} />
          <InfoRow icon={Briefcase} label="Role" value={user.role} />
          {user.department && (
            <InfoRow icon={Building} label="Department" value={user.department} />
          )}
          <InfoRow icon={Calendar} label="Member Since" value={user.memberSince} />
        </div>
        
        {canEdit && (
          <Button onClick={onEdit} className="mt-4">
            Edit Profile
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
```

**Implementation Checklist:**
- [ ] Create component
- [ ] Add props interface
- [ ] Render user data
- [ ] Add conditional edit button
- [ ] Style with Tailwind

---

#### 11.2 Statistics Widget (`components/widgets/StatisticsWidget.tsx`)
**Estimated Time:** 1 hour

**What to Implement:**
```typescript
interface StatisticsWidgetProps {
  stats: {
    total: number
    posted: number
    working: number
    resolved: number
    resolvedToday?: number
    resolvedThisWeek?: number
    avgResolveTime?: number
  }
}

export function StatisticsWidget({ stats }: StatisticsWidgetProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Statistics</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <StatItem label="Total" value={stats.total} icon={FileText} />
          <StatItem label="Posted" value={stats.posted} icon={AlertCircle} />
          <StatItem label="Working" value={stats.working} icon={Clock} />
          <StatItem label="Resolved" value={stats.resolved} icon={CheckCircle} />
          {stats.resolvedToday !== undefined && (
            <StatItem label="Today" value={stats.resolvedToday} icon={Calendar} />
          )}
          {stats.avgResolveTime !== undefined && (
            <StatItem 
              label="Avg Time" 
              value={`${stats.avgResolveTime}h`} 
              icon={TrendingUp} 
            />
          )}
        </div>
      </CardContent>
    </Card>
  )
}
```

**Implementation Checklist:**
- [ ] Create component
- [ ] Add grid layout
- [ ] Create StatItem sub-component
- [ ] Add icons
- [ ] Style responsively

---

#### 11.3 Post List Widget (`components/widgets/PostListWidget.tsx`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
interface PostListWidgetProps {
  posts: Post[]
  isLoading?: boolean
  emptyMessage?: string
  onPostClick?: (post: Post) => void
}

export function PostListWidget({
  posts,
  isLoading,
  emptyMessage = 'No posts found',
  onPostClick
}: PostListWidgetProps) {
  if (isLoading) {
    return <LoadingSpinner />
  }
  
  if (posts.length === 0) {
    return (
      <Card className="p-12 text-center">
        <p className="text-muted-foreground">{emptyMessage}</p>
      </Card>
    )
  }
  
  return (
    <div className="space-y-4">
      {posts.map(post => (
        <PostCard
          key={post.id}
          post={post}
          onClick={() => onPostClick?.(post)}
        />
      ))}
    </div>
  )
}
```

**Implementation Checklist:**
- [ ] Create component
- [ ] Add loading state
- [ ] Add empty state
- [ ] Use PostCard component
- [ ] Add click handler

---

#### 11.4 Post Form Widget (`components/widgets/PostFormWidget.tsx`)
**Estimated Time:** 3 hours

**What to Implement:**
```typescript
interface PostFormWidgetProps {
  fields: FieldDefinition[]
  onSubmit: (data: any) => Promise<any>
  isSubmitting?: boolean
  errors?: FormErrors
}

export function PostFormWidget({
  fields,
  onSubmit,
  isSubmitting,
  errors
}: PostFormWidgetProps) {
  const [formData, setFormData] = useState({})
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await onSubmit(formData)
  }
  
  return (
    <Card>
      <CardHeader>
        <CardTitle>Report New Issue</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {fields.map(field => (
            <FormField
              key={field.id}
              field={field}
              value={formData[field.id]}
              onChange={(value) => setFormData(prev => ({ ...prev, [field.id]: value }))}
              error={errors?.[field.id]}
            />
          ))}
          
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
```

**Implementation Checklist:**
- [ ] Create component
- [ ] Add form state
- [ ] Render dynamic fields
- [ ] Add validation display
- [ ] Add submit handler
- [ ] Handle loading state

---

#### 11.5 System Info Widget (`components/widgets/SystemInfoWidget.tsx`)
**Estimated Time:** 30 minutes

**What to Implement:**
```typescript
interface SystemInfoWidgetProps {
  version: string
  mode: 'local' | 'api'
  status?: 'active' | 'maintenance'
}

export function SystemInfoWidget({
  version,
  mode,
  status = 'active'
}: SystemInfoWidgetProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>System Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted-foreground">Version</span>
          <span className="font-medium">{version}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Storage Mode</span>
          <span className="font-medium">
            {mode === 'local' ? 'Local Development' : 'Production API'}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Status</span>
          <Badge variant={status === 'active' ? 'success' : 'warning'}>
            {status}
          </Badge>
        </div>
      </CardContent>
    </Card>
  )
}
```

**Implementation Checklist:**
- [ ] Create component
- [ ] Display system info
- [ ] Add status badge
- [ ] Style cleanly

---

### Step 12: Page Components

**Priority:** HIGH - Main pages

#### 12.1 Home Page (`components/pages/HomePage.tsx`)
**Estimated Time:** 1 hour

**What to Implement:**
```typescript
export function HomePage() {
  const vm = useHomePresenter()
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">All Issues</h1>
          <p className="text-muted-foreground">
            View and manage campus issues
          </p>
        </div>
        
        {vm.canCreatePost && (
          <Button onClick={() => navigate('/create')}>
            <Plus className="w-4 h-4 mr-2" />
            Report Issue
          </Button>
        )}
      </div>
      
      <StatisticsWidget stats={vm.stats} />
      
      <div className="flex gap-2">
        <FilterButton
          active={vm.filter === 'all'}
          onClick={() => vm.setFilter('all')}
        >
          All
        </FilterButton>
        <FilterButton
          active={vm.filter === 'posted'}
          onClick={() => vm.setFilter('posted')}
        >
          Posted
        </FilterButton>
        <FilterButton
          active={vm.filter === 'working'}
          onClick={() => vm.setFilter('working')}
        >
          Working
        </FilterButton>
      </div>
      
      <PostListWidget
        posts={vm.posts}
        isLoading={vm.isLoading}
      />
    </div>
  )
}
```

**Implementation Checklist:**
- [ ] Call presenter hook
- [ ] Render header with actions
- [ ] Render statistics
- [ ] Render filters
- [ ] Render post list
- [ ] Handle loading state

---

#### 12.2 Account Page (`components/pages/AccountPage.tsx`)
**Estimated Time:** 1 hour

**What to Implement:**
```typescript
export function AccountPage() {
  const vm = useAccountPresenter()
  
  if (vm.isLoading) {
    return <LoadingSpinner />
  }
  
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Account</h1>
        <p className="text-muted-foreground">
          Your profile and account information
        </p>
      </div>
      
      <WidgetRenderer widgets={vm.widgets} />
    </div>
  )
}
```

**Implementation Checklist:**
- [ ] Call presenter hook
- [ ] Use WidgetRenderer
- [ ] Add loading state
- [ ] Style layout

---

#### 12.3 Create Post Page (`components/pages/CreatePostPage.tsx`)
**Estimated Time:** 1 hour

**What to Implement:**
```typescript
export function CreatePostPage() {
  const vm = useCreatePostPresenter()
  const navigate = useNavigate()
  
  const handleSubmit = async (data: any) => {
    const result = await vm.handleSubmit(data)
    
    if (result.success) {
      toast.success('Issue reported successfully!')
      navigate('/')
    } else {
      toast.error('Failed to report issue')
    }
  }
  
  if (!vm.canCreate) {
    return (
      <Card className="p-12 text-center">
        <p>You don't have permission to create posts</p>
      </Card>
    )
  }
  
  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Report Issue</h1>
        <p className="text-muted-foreground">
          Submit a new campus issue or request
        </p>
      </div>
      
      <PostFormWidget
        fields={vm.fields}
        onSubmit={handleSubmit}
        isSubmitting={vm.isSubmitting}
        errors={vm.errors}
      />
    </div>
  )
}
```

**Implementation Checklist:**
- [ ] Call presenter hook
- [ ] Check permissions
- [ ] Use PostFormWidget
- [ ] Handle submit
- [ ] Add navigation
- [ ] Show toast notifications

---

#### 12.4 My Issues Page (`components/pages/MyIssuesPage.tsx`)
**Estimated Time:** 1 hour

**What to Implement:**
```typescript
export function MyIssuesPage() {
  const vm = useMyIssuesPresenter()
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Issues</h1>
        <p className="text-muted-foreground">
          Issues you've reported
        </p>
      </div>
      
      <StatisticsWidget stats={vm.stats} />
      
      <Tabs value={vm.activeTab} onValueChange={vm.setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">
            All ({vm.tabCounts.all})
          </TabsTrigger>
          <TabsTrigger value="posted">
            Posted ({vm.tabCounts.posted})
          </TabsTrigger>
          <TabsTrigger value="working">
            Working ({vm.tabCounts.working})
          </TabsTrigger>
          <TabsTrigger value="resolved">
            Resolved ({vm.tabCounts.resolved})
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value={vm.activeTab}>
          <PostListWidget posts={vm.posts} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
```

**Implementation Checklist:**
- [ ] Call presenter hook
- [ ] Render statistics
- [ ] Add tabs for filtering
- [ ] Render post list
- [ ] Show counts in tabs

---

#### 12.5 Resolved Page (`components/pages/ResolvedPage.tsx`)
**Estimated Time:** 1 hour

**What to Implement:**
```typescript
export function ResolvedPage() {
  const vm = useResolvedPresenter()
  
  if (vm.isEmpty) {
    return (
      <Card className="p-12 text-center">
        <CheckCircle className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
        <p className="text-muted-foreground">No resolved issues yet</p>
      </Card>
    )
  }
  
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Resolved Issues</h1>
          <p className="text-muted-foreground">
            Issues that have been resolved
          </p>
        </div>
        
        <Select value={vm.timePeriod} onValueChange={vm.setTimePeriod}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Time</SelectItem>
            <SelectItem value="today">Today</SelectItem>
            <SelectItem value="week">This Week</SelectItem>
            <SelectItem value="month">This Month</SelectItem>
          </SelectContent>
        </Select>
      </div>
      
      <StatisticsWidget stats={vm.stats} />
      
      <PostListWidget posts={vm.posts} />
    </div>
  )
}
```

**Implementation Checklist:**
- [ ] Call presenter hook
- [ ] Add empty state
- [ ] Add time filter
- [ ] Render statistics
- [ ] Render post list

---

### Step 13: Layout Components

**Priority:** HIGH - Navigation and structure

#### 13.1 Sidebar (`components/layout/Sidebar.tsx`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
export function Sidebar() {
  const user = useAuthStore(state => state.user)
  const currentView = useCurrentView()
  const navigate = useNavigate()
  const logout = useAuthStore(state => state.logout)
  
  // Get navigation items from registry
  const navItems = useMemo(() => 
    user ? navigationRegistry.getNavigationItems(user.role) : [],
    [user]
  )
  
  return (
    <aside className="w-64 border-r bg-muted/10 flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b">
        <h1 className="text-2xl font-bold">CampusHub</h1>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navItems.map(item => (
          <NavItem
            key={item.id}
            icon={item.icon}
            label={item.label}
            active={currentView === item.id}
            onClick={() => navigate(item.path)}
          />
        ))}
      </nav>
      
      {/* User section */}
      <div className="p-4 border-t">
        <DropdownMenu>
          <DropdownMenuTrigger>
            <div className="flex items-center gap-3">
              <Avatar>
                <AvatarImage src={user?.avatar} />
                <AvatarFallback>
                  {userService.getUserInitials(user?.name || '')}
                </AvatarFallback>
              </Avatar>
              <div className="text-left">
                <p className="font-medium">{user?.name}</p>
                <p className="text-xs text-muted-foreground">{user?.role}</p>
              </div>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => navigate('/account')}>
              Account
            </DropdownMenuItem>
            <DropdownMenuItem onClick={logout}>
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  )
}
```

**Implementation Checklist:**
- [ ] Get nav items from registry
- [ ] Render logo
- [ ] Render navigation items
- [ ] Highlight active item
- [ ] Add user section
- [ ] Add logout functionality

---

### Step 14: Auth Components

**Priority:** HIGH - Required for login

#### 14.1 Login Page (`components/auth/LoginPage.tsx`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  
  const login = useAuthStore(state => state.login)
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')
    
    try {
      // Validate
      const result = loginSchema.safeParse({ email, password })
      if (!result.success) {
        setError(result.error.errors[0].message)
        return
      }
      
      // Login
      await login(email, password)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setIsLoading(false)
    }
  }
  
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Login</CardTitle>
          <CardDescription>Enter your credentials to continue</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Email</Label>
              <Input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="your@email.com"
              />
            </div>
            
            <div>
              <Label>Password</Label>
              <Input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
              />
            </div>
            
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Logging in...' : 'Login'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
```

**Implementation Checklist:**
- [ ] Create form
- [ ] Add validation
- [ ] Call auth store
- [ ] Handle errors
- [ ] Add loading state
- [ ] Style cleanly

---

## Phase 6: App Layer (Week 5)

### Step 15: Next.js App Setup

**Priority:** CRITICAL - Entry point

#### 15.1 Root Layout (`app/layout.tsx`)
**Estimated Time:** 1 hour

**What to Implement:**
```typescript
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: 'CampusHub Cascade',
  description: 'Campus issue tracking system'
}

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
```

**Implementation Checklist:**
- [ ] Set up fonts
- [ ] Import global CSS
- [ ] Add Toaster
- [ ] Set metadata

---

#### 15.2 Main Page (`app/page.tsx`)
**Estimated Time:** 2 hours

**What to Implement:**
```typescript
'use client'

import { useEffect, useState } from 'react'
import { useAuthStore } from '@/features/auth'
import { usePostsStore } from '@/features/posts'
import { navigationRegistry } from '@/lib/registry/navigation.registry'
import { Sidebar } from '@/components/layout/Sidebar'
import { LoginPage } from '@/components/auth/LoginPage'

export default function Page() {
  const isAuthenticated = useAuthStore(state => state.isAuthenticated)
  const isLoading = useAuthStore(state => state.isLoading)
  const initializeAuth = useAuthStore(state => state.initializeAuth)
  const loadPosts = usePostsStore(state => state.loadPosts)
  
  const [currentView, setCurrentView] = useState('home')
  
  // Initialize on mount
  useEffect(() => {
    initializeAuth()
  }, [initializeAuth])
  
  // Load posts when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      loadPosts()
    }
  }, [isAuthenticated, loadPosts])
  
  // Show loading
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    )
  }
  
  // Show login
  if (!isAuthenticated) {
    return <LoginPage />
  }
  
  // Get current view component from registry
  const viewDef = navigationRegistry.getView(currentView)
  const ViewComponent = viewDef?.component
  
  if (!ViewComponent) {
    return <div>View not found</div>
  }
  
  return (
    <div className="flex min-h-screen">
      <Sidebar currentView={currentView} onNavigate={setCurrentView} />
      
      <main className="flex-1 p-8 overflow-auto">
        <ViewComponent />
      </main>
    </div>
  )
}
```

**Implementation Checklist:**
- [ ] Add auth initialization
- [ ] Add loading state
- [ ] Show login when not authenticated
- [ ] Use navigation registry
- [ ] Render dynamic views
- [ ] Add sidebar

---

#### 15.3 Global Styles (`app/globals.css`)
**Estimated Time:** 1 hour

**What to Copy:**
```css
/* Copy from Cascade/app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 222.2 84% 4.9%;
    /* ... all CSS variables */
  }
}
```

**Implementation Checklist:**
- [ ] Copy Tailwind imports
- [ ] Copy CSS variables
- [ ] Copy design system colors
- [ ] Test dark mode (if implemented)

---

### Step 16: Configuration Files

**Priority:** HIGH - Required to run

#### 16.1 Package.json
**Estimated Time:** 30 minutes

**What to Include:**
```json
{
  "name": "cascade-refactored",
  "version": "1.0.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "zustand": "^4.4.0",
    "zod": "^3.22.0",
    "lucide-react": "^0.300.0",
    "clsx": "^2.0.0",
    "tailwind-merge": "^2.0.0",
    "framer-motion": "^10.0.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.0.0",
    "@types/react-dom": "^18.0.0",
    "typescript": "^5.0.0",
    "tailwindcss": "^3.4.0",
    "postcss": "^8.0.0",
    "autoprefixer": "^10.0.0",
    "eslint": "^8.0.0",
    "eslint-config-next": "^14.0.0"
  }
}
```

**Implementation Checklist:**
- [ ] Add all dependencies
- [ ] Add dev dependencies
- [ ] Add scripts
- [ ] Run npm install

---

#### 16.2 TypeScript Config (`tsconfig.json`)
**Estimated Time:** 15 minutes

**What to Configure:**
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx"],
  "exclude": ["node_modules"]
}
```

**Implementation Checklist:**
- [ ] Copy config
- [ ] Set up path aliases
- [ ] Enable strict mode

---

#### 16.3 Tailwind Config (`tailwind.config.ts`)
**Estimated Time:** 15 minutes

**What to Configure:**
```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        // ... rest of colors
      }
    }
  },
  plugins: []
}

export default config
```

**Implementation Checklist:**
- [ ] Copy from Cascade
- [ ] Add content paths
- [ ] Configure colors
- [ ] Test build

---

#### 16.4 Next Config (`next.config.mjs`)
**Estimated Time:** 15 minutes

**What to Configure:**
```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['api.dicebear.com'], // For avatars
  },
  experimental: {
    serverActions: true
  }
}

export default nextConfig
```

**Implementation Checklist:**
- [ ] Add image domains
- [ ] Configure experimental features
- [ ] Test build

---

## Phase 7: Testing & Polish (Week 5-6)

### Step 17: Testing

**Priority:** MEDIUM - Quality assurance

#### 17.1 Unit Tests for Services
**Estimated Time:** 4 hours

**What to Test:**
- [ ] Statistics calculations
- [ ] Post filtering/sorting
- [ ] User formatting
- [ ] Permission rules
- [ ] Validation rules

---

#### 17.2 Integration Tests
**Estimated Time:** 4 hours

**What to Test:**
- [ ] Auth flow (login/logout)
- [ ] Post CRUD operations
- [ ] Navigation between views
- [ ] Permission checks
- [ ] Form validation

---

### Step 18: Documentation

**Priority:** LOW - But important

#### 18.1 Code Comments
**Estimated Time:** 2 hours

**What to Document:**
- [ ] Add JSDoc to all public functions
- [ ] Add inline comments for complex logic
- [ ] Document architecture decisions

---

#### 18.2 README Updates
**Estimated Time:** 1 hour

**What to Update:**
- [ ] Installation instructions
- [ ] Architecture overview
- [ ] Development workflow
- [ ] Deployment guide

---

## 🎯 Quick Start Guide

### Day 1: Foundation
1. Create types.ts (2-3 hours)
2. Create config.ts (1 hour)
3. Create utils.ts (2 hours)

### Day 2: Storage
4. Create storage adapters (5 hours)

### Day 3-4: State
5. Refactor auth store (3 hours)
6. Refactor posts store (4 hours)

### Day 5-6: Logic
7. Create services (7 hours)
8. Create rules (6 hours)
9. Create registries (4 hours)

### Day 7-10: Presenters
10. Create all presenters (12 hours)
11. Create schemas (2 hours)

### Day 11-14: UI
12. Copy UI components (2 hours)
13. Create shared components (4 hours)
14. Create widgets (8 hours)
15. Create pages (5 hours)
16. Create layout (2 hours)

### Day 15-16: App
17. Set up Next.js app (4 hours)
18. Configure project (2 hours)

### Day 17-20: Testing
19. Write tests (8 hours)
20. Fix bugs (variable)

---

## ✅ Progress Tracking

Use this checklist to track your progress:

### Foundation
- [ ] Types defined
- [ ] Config created
- [ ] Utils implemented
- [ ] Storage adapters working

### State Management
- [ ] Auth store simplified
- [ ] Posts store simplified
- [ ] Feature exports working

### Business Logic
- [ ] Statistics service complete
- [ ] Post service complete
- [ ] User service complete
- [ ] Permission rules complete
- [ ] Validation rules complete
- [ ] Display rules complete
- [ ] Navigation registry complete
- [ ] Fields registry complete

### UI Logic
- [ ] Post schema created
- [ ] User schema created
- [ ] Home presenter working
- [ ] Account presenter working
- [ ] Create post presenter working
- [ ] My issues presenter working
- [ ] Resolved presenter working

### UI Components
- [ ] Base UI components copied
- [ ] Widget renderer created
- [ ] Post card created
- [ ] Status badge created
- [ ] Profile widget created
- [ ] Statistics widget created
- [ ] Post list widget created
- [ ] Post form widget created
- [ ] System info widget created
- [ ] Home page created
- [ ] Account page created
- [ ] Create post page created
- [ ] My issues page created
- [ ] Resolved page created
- [ ] Sidebar created
- [ ] Login page created

### App Layer
- [ ] Root layout created
- [ ] Main page created
- [ ] Global styles configured
- [ ] Package.json configured
- [ ] TypeScript configured
- [ ] Tailwind configured
- [ ] Next.js configured

### Testing & Polish
- [ ] Unit tests written
- [ ] Integration tests written
- [ ] Documentation updated
- [ ] Code commented
- [ ] README updated

---

**Ready to start? Begin with Phase 1, Step 1: Core Types!**

