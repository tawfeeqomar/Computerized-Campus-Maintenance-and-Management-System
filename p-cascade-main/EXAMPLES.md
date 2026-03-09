# 💡 Code Examples

**Real-world examples for common Cascade development patterns**

---

## Table of Contents

1. [Feature Implementation](#feature-implementation)
2. [API Integration](#api-integration)
3. [State Management](#state-management)
4. [Form Handling](#form-handling)
5. [Error Handling](#error-handling)
6. [Authentication](#authentication)
7. [Testing Patterns](#testing-patterns)

---

## Feature Implementation

### Example 1: Adding a "Priority" Field

**Complete walkthrough from types to UI**

#### Step 1: Types

```typescript
// lib/types.ts
export type IssuePriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Issue {
  id: string;
  title: string;
  priority: IssuePriority;  // New field
  // ... other fields
}
```

#### Step 2: Schema

```typescript
// lib/schemas/post.schema.ts
import { z } from 'zod';

export const postSchema = z.object({
  title: z.string().min(10),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  // ... other fields
});

export type PostInput = z.infer<typeof postSchema>;
```

#### Step 3: Service

```typescript
// lib/services/post.service.ts
export const postService = {
  calculatePriorityScore(issue: Issue): number {
    const scores = { low: 1, medium: 2, high: 3, urgent: 4 };
    return scores[issue.priority];
  },
  
  sortByPriority(issues: Issue[]): Issue[] {
    return [...issues].sort((a, b) => 
      this.calculatePriorityScore(b) - this.calculatePriorityScore(a)
    );
  },
};
```

#### Step 4: UI Component

```typescript
// components/shared/PriorityBadge.tsx
import { Badge } from '@/components/ui/badge';
import { AlertCircle } from 'lucide-react';
import type { IssuePriority } from '@/lib/types';

const PRIORITY_CONFIG = {
  low: { variant: 'secondary', color: 'text-gray-600' },
  medium: { variant: 'default', color: 'text-blue-600' },
  high: { variant: 'warning', color: 'text-yellow-600' },
  urgent: { variant: 'destructive', color: 'text-red-600' },
} as const;

export function PriorityBadge({ priority }: { priority: IssuePriority }) {
  const config = PRIORITY_CONFIG[priority];
  
  return (
    <Badge variant={config.variant} className="gap-1">
      <AlertCircle size={12} className={config.color} />
      {priority.toUpperCase()}
    </Badge>
  );
}
```

#### Step 5: Form Field

```typescript
// components/widgets/PostFormWidget.tsx
import { Select } from '@/components/ui/select';

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'urgent', label: 'Urgent' },
];

export function PostFormWidget() {
  const [formData, setFormData] = useState({
    title: '',
    priority: 'medium' as IssuePriority,
  });
  
  return (
    <form>
      <Select
        label="Priority"
        options={PRIORITY_OPTIONS}
        value={formData.priority}
        onChange={(value) => setFormData({ ...formData, priority: value })}
      />
    </form>
  );
}
```

---

## API Integration

### Example 2: Creating an API Endpoint with Error Handling

```typescript
// app/api/issues/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import { postSchema } from '@/lib/schemas/post.schema';

// POST /api/issues - Create new issue
export async function POST(req: NextRequest) {
  try {
    // 1. Authenticate
    const { user } = await auth(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // 2. Parse and validate request body
    const body = await req.json();
    const validation = postSchema.safeParse(body);
    
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten() },
        { status: 400 }
      );
    }
    
    const data = validation.data;
    
    // 3. Check permissions
    if (user.role === 'student' && data.department !== user.department) {
      return NextResponse.json(
        { error: 'Cannot create issues for other departments' },
        { status: 403 }
      );
    }
    
    // 4. Create issue
    const issue = await db.issue.create({
      data: {
        ...data,
        createdById: user.id,
        createdAt: new Date(),
      },
    });
    
    // 5. Send notifications (async, don't wait)
    notificationService.sendIssueCreated(issue).catch(console.error);
    
    // 6. Return success
    return NextResponse.json(
      { issue },
      { status: 201 }
    );
    
  } catch (error) {
    // Catch unexpected errors
    console.error('Error creating issue:', error);
    
    // Don't leak error details to client
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// GET /api/issues - List issues
export async function GET(req: NextRequest) {
  try {
    const { user } = await auth(req);
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }
    
    // Parse query params
    const { searchParams } = new URL(req.url);
    const status = searchParams.get('status');
    const department = searchParams.get('department');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    
    // Build filters
    const where: any = {};
    
    if (status) {
      where.status = status;
    }
    
    if (department) {
      where.department = department;
    }
    
    // Students can only see their own issues
    if (user.role === 'student') {
      where.createdById = user.id;
    }
    
    // Fetch issues
    const [issues, total] = await Promise.all([
      db.issue.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: {
            select: { id: true, name: true, avatar: true },
          },
        },
      }),
      db.issue.count({ where }),
    ]);
    
    return NextResponse.json({
      issues,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
    
  } catch (error) {
    console.error('Error fetching issues:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

---

## State Management

### Example 3: Zustand Store with Persistence and Middleware

```typescript
// features/posts/store.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { devtools } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { postService } from '@/lib/services/post.service';
import type { Issue } from '@/lib/types';

interface PostsState {
  posts: Issue[];
  isLoading: boolean;
  error: string | null;
  filters: {
    status?: string;
    department?: string;
    search?: string;
  };
  
  // Actions
  loadPosts: () => Promise<void>;
  createPost: (data: CreatePostInput) => Promise<void>;
  updatePost: (id: string, data: Partial<Issue>) => Promise<void>;
  deletePost: (id: string) => Promise<void>;
  setFilters: (filters: Partial<PostsState['filters']>) => void;
  clearFilters: () => void;
}

export const usePostsStore = create<PostsState>()(
  // Apply middleware
  devtools(
    persist(
      immer((set, get) => ({
        posts: [],
        isLoading: false,
        error: null,
        filters: {},
        
        loadPosts: async () => {
          set({ isLoading: true, error: null });
          
          try {
            const { filters } = get();
            const posts = await postService.getPosts(filters);
            
            set({ posts, isLoading: false });
          } catch (error) {
            set({ 
              error: error instanceof Error ? error.message : 'Failed to load posts',
              isLoading: false,
            });
          }
        },
        
        createPost: async (data) => {
          set({ isLoading: true, error: null });
          
          try {
            const newPost = await postService.createPost(data);
            
            set((state) => {
              state.posts.unshift(newPost);
              state.isLoading = false;
            });
          } catch (error) {
            set({ 
              error: error instanceof Error ? error.message : 'Failed to create post',
              isLoading: false,
            });
            throw error;
          }
        },
        
        updatePost: async (id, data) => {
          const originalPosts = get().posts;
          
          // Optimistic update
          set((state) => {
            const index = state.posts.findIndex(p => p.id === id);
            if (index !== -1) {
              state.posts[index] = { ...state.posts[index], ...data };
            }
          });
          
          try {
            await postService.updatePost(id, data);
          } catch (error) {
            // Revert on error
            set({ posts: originalPosts, error: 'Failed to update post' });
            throw error;
          }
        },
        
        deletePost: async (id) => {
          const originalPosts = get().posts;
          
          // Optimistic delete
          set((state) => {
            state.posts = state.posts.filter(p => p.id !== id);
          });
          
          try {
            await postService.deletePost(id);
          } catch (error) {
            // Revert on error
            set({ posts: originalPosts, error: 'Failed to delete post' });
            throw error;
          }
        },
        
        setFilters: (filters) => {
          set((state) => {
            state.filters = { ...state.filters, ...filters };
          });
          get().loadPosts();
        },
        
        clearFilters: () => {
          set({ filters: {} });
          get().loadPosts();
        },
      })),
      {
        name: 'posts-storage',
        storage: createJSONStorage(() => localStorage),
        partialize: (state) => ({
          // Only persist posts, not loading/error states
          posts: state.posts,
          filters: state.filters,
        }),
      }
    ),
    { name: 'PostsStore' }
  )
);

// Selector hooks (memoized)
export const usePosts = () => usePostsStore((state) => state.posts);
export const usePostsLoading = () => usePostsStore((state) => state.isLoading);
export const usePostsError = () => usePostsStore((state) => state.error);
export const usePostsActions = () => usePostsStore((state) => ({
  loadPosts: state.loadPosts,
  createPost: state.createPost,
  updatePost: state.updatePost,
  deletePost: state.deletePost,
  setFilters: state.setFilters,
  clearFilters: state.clearFilters,
}));
```

**Usage:**

```typescript
// In a component
import { usePosts, usePostsActions, usePostsLoading } from '@/features/posts/store';

export function IssueList() {
  const posts = usePosts();
  const isLoading = usePostsLoading();
  const { loadPosts, setFilters } = usePostsActions();
  
  useEffect(() => {
    loadPosts();
  }, []);
  
  if (isLoading) return <Spinner />;
  
  return (
    <div>
      {posts.map(post => (
        <IssueCard key={post.id} issue={post} />
      ))}
    </div>
  );
}
```

---

## Form Handling

### Example 4: Complex Form with Validation

```typescript
// components/widgets/CreateIssueForm.tsx
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select } from '@/components/ui/select';
import { usePostsActions } from '@/features/posts/store';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';

const formSchema = z.object({
  title: z.string()
    .min(10, 'Title must be at least 10 characters')
    .max(200, 'Title must be less than 200 characters'),
  description: z.string()
    .min(20, 'Description must be at least 20 characters')
    .max(2000, 'Description must be less than 2000 characters'),
  room: z.string()
    .regex(/^\d{3}$/, 'Room must be 3 digits'),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  attachments: z.array(z.instanceof(File))
    .max(3, 'Maximum 3 files allowed')
    .optional(),
});

type FormData = z.infer<typeof formSchema>;

export function CreateIssueForm() {
  const router = useRouter();
  const { createPost } = usePostsActions();
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      description: '',
      room: '',
      priority: 'medium',
      attachments: [],
    },
  });
  
  const attachments = watch('attachments');
  
  const onSubmit = async (data: FormData) => {
    setIsSubmitting(true);
    
    try {
      // Upload attachments first
      const attachmentUrls = await Promise.all(
        (data.attachments || []).map(file => uploadService.uploadFile(file))
      );
      
      // Create issue
      await createPost({
        ...data,
        attachments: attachmentUrls,
      });
      
      toast.success('Issue created successfully!');
      router.push('/issues');
      
    } catch (error) {
      toast.error('Failed to create issue. Please try again.');
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };
  
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Title */}
      <div>
        <Input
          {...register('title')}
          label="Title"
          placeholder="Broken projector in Room 204"
          error={errors.title?.message}
        />
      </div>
      
      {/* Description */}
      <div>
        <Textarea
          {...register('description')}
          label="Description"
          placeholder="Describe the issue in detail..."
          rows={5}
          error={errors.description?.message}
        />
      </div>
      
      {/* Room */}
      <div>
        <Input
          {...register('room')}
          label="Room Number"
          placeholder="204"
          maxLength={3}
          error={errors.room?.message}
        />
      </div>
      
      {/* Priority */}
      <div>
        <Select
          label="Priority"
          options={[
            { value: 'low', label: 'Low' },
            { value: 'medium', label: 'Medium' },
            { value: 'high', label: 'High' },
            { value: 'urgent', label: 'Urgent' },
          ]}
          value={watch('priority')}
          onChange={(value) => setValue('priority', value as any)}
          error={errors.priority?.message}
        />
      </div>
      
      {/* File Upload */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Attachments (Optional)
        </label>
        <input
          type="file"
          accept="image/*"
          multiple
          max={3}
          onChange={(e) => {
            const files = Array.from(e.target.files || []);
            setValue('attachments', files);
          }}
          className="block w-full text-sm"
        />
        {errors.attachments && (
          <p className="text-sm text-red-600 mt-1">
            {errors.attachments.message}
          </p>
        )}
        {attachments && attachments.length > 0 && (
          <ul className="mt-2 space-y-1">
            {attachments.map((file, i) => (
              <li key={i} className="text-sm text-gray-600">
                {file.name} ({(file.size / 1024).toFixed(2)} KB)
              </li>
            ))}
          </ul>
        )}
      </div>
      
      {/* Submit */}
      <div className="flex gap-4">
        <Button
          type="submit"
          disabled={isSubmitting}
          isLoading={isSubmitting}
        >
          Create Issue
        </Button>
        <Button
          type="button"
          variant="secondary"
          onClick={() => router.back()}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
```

---

## Error Handling

### Example 5: Comprehensive Error Boundary

```typescript
// components/shared/ErrorBoundary.tsx
import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log to error reporting service
    console.error('Error caught by boundary:', error, errorInfo);
    
    // Send to Sentry
    if (typeof window !== 'undefined' && window.Sentry) {
      window.Sentry.captureException(error, {
        contexts: {
          react: {
            componentStack: errorInfo.componentStack,
          },
        },
      });
    }
  }
  
  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };
  
  render() {
    if (this.state.hasError) {
      // Custom fallback
      if (this.props.fallback) {
        return this.props.fallback;
      }
      
      // Default fallback
      return (
        <div className="flex flex-col items-center justify-center min-h-screen p-4">
          <AlertTriangle className="text-red-500 mb-4" size={64} />
          <h1 className="text-2xl font-bold mb-2">Oops! Something went wrong</h1>
          <p className="text-gray-600 mb-4 text-center max-w-md">
            {this.state.error?.message || 'An unexpected error occurred'}
          </p>
          <div className="flex gap-4">
            <Button onClick={this.handleReset}>
              Try Again
            </Button>
            <Button
              variant="secondary"
              onClick={() => window.location.href = '/'}
            >
              Go Home
            </Button>
          </div>
          
          {process.env.NODE_ENV === 'development' && (
            <details className="mt-8 p-4 bg-gray-100 rounded max-w-2xl">
              <summary className="cursor-pointer font-semibold">
                Error Details (Dev Only)
              </summary>
              <pre className="mt-2 text-sm overflow-auto">
                {this.state.error?.stack}
              </pre>
            </details>
          )}
        </div>
      );
    }
    
    return this.props.children;
  }
}

// Usage
export default function App() {
  return (
    <ErrorBoundary>
      <YourApp />
    </ErrorBoundary>
  );
}
```

---

**More examples available in the repository's `/examples` directory.**

**Last Updated:** October 2025  
**Version:** 1.0.0

