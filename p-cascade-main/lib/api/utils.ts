import { User, AuthUser, PostStatus, PostPriority } from '@/lib/types'

/**
 * Safely converts User (with password) to AuthUser (without password)
 * This prevents password hash from being sent to client
 * 
 * @param user - User object from database (contains passwordHash)
 * @returns AuthUser object without sensitive data
 */
export function toAuthUser(user: {
  id: string
  email: string
  name: string
  role: 'student' | 'hod' | 'department'
  department?: string | null
  avatar?: string | null
  createdAt?: Date
  updatedAt?: Date
  passwordHash?: string
}): AuthUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    department: user.department ?? undefined,
    avatar: user.avatar ?? undefined,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  }
}

/**
 * Safely converts array of Users to AuthUsers
 * Filters out password hashes from all users
 * 
 * @param users - Array of User objects
 * @returns Array of AuthUser objects
 */
export function toAuthUsers(users: User[]): AuthUser[] {
  return users.map(toAuthUser)
}

/**
 * Converts Prisma status value to TypeScript PostStatus
 * 
 * @param value - Status value from Prisma
 * @returns PostStatus value for TypeScript
 */
export function toPostStatus(value: string): PostStatus {
  return value as PostStatus
}

/**
 * Converts Prisma priority value to TypeScript PostPriority
 * 
 * @param value - Priority value from Prisma
 * @returns PostPriority value for TypeScript
 */
export function toPostPriority(value: string): PostPriority {
  return value as PostPriority
}
