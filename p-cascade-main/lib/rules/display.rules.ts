import type { AuthUser, Post } from '@/lib/types'

type DisplayRule = (user: AuthUser | null, context?: any) => boolean

/**
 * Display rules for UI elements
 */
const DISPLAY_RULES: Record<string, DisplayRule> = {
  'createPostButton': (user) => !!user,
  
  'deleteButton': (user, post: Post) => 
    !!user && (
      user.role === 'hod' || 
      post.authorId === user.id
    ),
  
  'editButton': (user, post: Post) => 
    !!user && (
      user.role === 'hod' || 
      user.role === 'department' || 
      post.authorId === user.id
    ),
  
  'statusSelector': (user) => 
    !!user && (
      user.role === 'hod' || 
      user.role === 'department'
    ),
  
  'analyticsTab': (user) => !!user && user.role === 'hod',
  
  'adminPanel': (user) => !!user && user.role === 'hod'
}

/**
 * Check if element should be shown
 */
export function shouldShowElement(user: AuthUser | null, elementId: string, context?: any): boolean {
  const rule = DISPLAY_RULES[elementId]
  
  if (!rule) {
    console.warn(`No display rule found for element: ${elementId}`)
    return false
  }
  
  return rule(user, context)
}

/**
 * Get all visible elements
 */
export function getVisibleElements(
  user: AuthUser | null,
  elementIds: string[],
  context?: any
): string[] {
  return elementIds.filter(id => shouldShowElement(user, id, context))
}



