import { Post, PostStatus } from '@/lib/types'

/**
 * Filter posts by status
 */
export function filterPostsByStatus<T extends Post>(posts: T[], status: PostStatus): T[] {
  return posts.filter(post => post.status === status)
}

/**
 * Filter posts by user ID (author)
 */
export function filterPostsByUser<T extends Post>(posts: T[], userId: string): T[] {
  return posts.filter(post => post.authorId === userId)
}

/**
 * Filter posts assigned to a specific user
 */
export function filterPostsByAssignedUser<T extends Post>(posts: T[], userId: string): T[] {
  return posts.filter(post => post.assignedTo === userId)
}

/**
 * Filter posts by date range
 */
export function filterPostsByDateRange<T extends Post>(posts: T[], start: Date, end: Date): T[] {
  return posts.filter(post => {
    const postDate = new Date(post.createdAt)
    return postDate >= start && postDate <= end
  })
}

/**
 * Sort posts by creation date
 */
export function sortPostsByDate<T extends Post>(posts: T[], order: 'asc' | 'desc' = 'desc'): T[] {
  return [...posts].sort((a, b) => {
    const comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    return order === 'asc' ? comparison : -comparison
  })
}

/**
 * Sort posts by priority
 */
export function sortPostsByPriority(posts: Post[]): Post[] {
  const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 }
  
  return [...posts].sort((a, b) => {
    const aPriority = a.priority ? priorityOrder[a.priority] : 0
    const bPriority = b.priority ? priorityOrder[b.priority] : 0
    return bPriority - aPriority // Higher priority first
  })
}

/**
 * Transform post for display
 */
export function transformPostForDisplay(post: Post) {
  return {
    ...post,
    formattedDate: new Date(post.createdAt).toLocaleDateString(),
    canEdit: true, // Will be set by presenter based on user permissions
    canDelete: true // Will be set by presenter based on user permissions
  }
}



