// User types
export type UserRole = 'student' | 'hod' | 'department'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  department?: string
  avatar?: string
  createdAt: Date
  updatedAt: Date
}

export interface AuthUser {
  id: string
  email: string
  name: string
  role: UserRole
  department?: string
  avatar?: string
  createdAt?: Date
  updatedAt?: Date
}

// Post types
export type PostStatus = 'posted' | 'working' | 'resolved'
export type PostPriority = 'low' | 'medium' | 'high' | 'critical'

export interface Post {
  id: string
  title: string
  description: string
  status: PostStatus
  priority?: PostPriority
  roomNumber?: string
  images: string[]
  authorId: string
  assignedTo?: string
  assignedBy?: string
  assignedAt?: Date
  completedBy?: string
  completedAt?: Date
  completionNotes?: string
  pendingFinalization?: boolean
  resolvedAt?: Date
  resolvedBy?: string
  deletionDeadline?: Date
  createdAt: Date
  updatedAt: Date
}

// Post with author information (from API)
export interface PostWithAuthor extends Post {
  author: AuthUser
}

// Extended Post type with computed fields from presenters
export interface DisplayPost extends Post {
  formattedDate: string
  canEdit: boolean
  canDelete: boolean
  canChangeStatus: boolean
  canAssign?: boolean
  canComplete?: boolean
  // Optional author display fields injected by presenters
  authorName?: string
  authorAvatar?: string
}

// Form data type - used when user fills the form (with File objects)
export interface CreatePostFormData {
  title: string
  description: string
  roomNumber?: string
  images?: File[] // Raw files from input - will be uploaded to get URLs before saving to DB
}

// API payload type - used after images are uploaded (with string URLs)
export interface CreatePostPayload {
  title: string
  description: string
  roomNumber?: string
  images?: string[] // Image URLs after upload
}

// Alias for backward compatibility - defaults to payload (string[]) since that's what store/API expect
export type CreatePostData = CreatePostPayload

// API types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
}

// UI types
export interface ToastOptions {
  title: string
  description?: string
  variant?: 'default' | 'destructive'
}

// Form types
export interface FormErrors {
  [key: string]: string
}

export interface ValidationResult {
  isValid: boolean
  errors: FormErrors
}

// Field definition for dynamic forms
export interface FieldDefinition {
  id: string
  label: string
  type: 'text' | 'textarea' | 'file'
  placeholder?: string
  required: boolean
  validation?: {
    min?: number
    max?: number
    pattern?: string
    custom?: (value: string) => boolean | string
  }
  helpText?: string
}

// Notification types
export type NotificationType = 
  | 'POST_CREATED'
  | 'POST_VIEWED'
  | 'POST_STATUS_CHANGED'
  | 'POST_ASSIGNED'
  | 'POST_COMPLETED'
  | 'POST_PENDING_FINALIZATION'
  | 'POST_RESOLVED'
  | 'POST_COMMENTED'
  | 'POST_UPDATED'
  | 'POST_DELETED'
  | 'USER_MENTIONED'
  | 'ASSIGNMENT_REMINDER'
  | 'RESOLUTION_REMINDER'

export type NotificationChannel = 'IN_APP' | 'EMAIL' | 'PUSH' | 'SMS'

export type NotificationPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT'

export interface Notification {
  id: string
  userId: string
  type: NotificationType
  title: string
  message: string
  data?: Record<string, unknown>
  read: boolean
  readAt?: Date
  channel: NotificationChannel
  priority: NotificationPriority
  actionUrl?: string
  postId?: string
  createdAt: Date
}



