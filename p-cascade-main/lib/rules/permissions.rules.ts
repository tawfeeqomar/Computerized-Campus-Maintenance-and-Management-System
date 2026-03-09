import { Post } from '@/lib/types'
import type { AuthUser } from '@/lib/types'
import { isPostLocked } from './status.rules'

type PermissionRule = (user: AuthUser | null, resource?: any) => boolean

/**
 * Permission rules mapping
 */
const PERMISSION_RULES: Record<string, PermissionRule> = {
  // Post permissions
  'post:create': (user) => !!user,
  
  'post:edit': (user, post: Post) => {
    if (!user) return false
    
    // HOD and Department can always edit
    if (user.role === 'hod' || user.role === 'department') {
      return true
    }
    
    // Authors can only edit posts with status "posted"
    if (post.authorId === user.id) {
      return !isPostLocked(post.status)
    }
    
    return false
  },
  
  'post:delete': (user, post: Post) => {
    if (!user) return false
    
    // HOD can always delete
    if (user.role === 'hod') {
      return true
    }
    
    // Authors can delete "posted" and "resolved" posts, but not "working"
    if (post.authorId === user.id) {
      return post.status !== 'working'
    }
    
    return false
  },
  
  'post:changeStatus': (user, post: Post) => {
    if (!user) return false
    
    // HOD can always change status
    if (user.role === 'hod') return true
    
    // Department can change status (but not finalize from pending)
    if (user.role === 'department') {
      // Can change if not pending finalization OR if moving away from working
      return !post?.pendingFinalization || post?.status !== 'working'
    }
    
    return false
  },
  
  'post:assign': (user) => !!user && user.role === 'hod',
  
  'post:complete': (user, post: Post) => {
    if (!user) return false
    // Only assigned department user can submit completion
    // Status must be "working" and not already pending
    return (
      post.assignedTo === user.id && 
      post.status === 'working' && 
      !post.pendingFinalization
    )
  },
  
  'post:finalize': (user, post: Post) => {
    if (!user) return false
    // Only HOD can finalize, and only if pending
    return (
      user.role === 'hod' && 
      post.status === 'working' && 
      post.pendingFinalization === true
    )
  },
  
  // User permissions
  'user:viewAll': (user) => 
    !!user && (
      user.role === 'hod' || 
      user.role === 'department'
    ),
  
  'profile:edit': (user) => !!user,
  
  // Analytics permissions
  'analytics:view': (user) => !!user && user.role === 'hod'
}

/**
 * Check if user can perform an action
 */
export function canPerform(user: AuthUser | null, action: string, resource?: any): boolean {
  const rule = PERMISSION_RULES[action]
  
  if (!rule) {
    console.warn(`No permission rule found for action: ${action}`)
    return false
  }
  
  return rule(user, resource)
}

/**
 * Check multiple permissions at once
 */
export function canPerformMany(
  user: AuthUser | null,
  actions: string[],
  resource?: any
): Record<string, boolean> {
  const results: Record<string, boolean> = {}
  
  for (const action of actions) {
    results[action] = canPerform(user, action, resource)
  }
  
  return results
}

/**
 * Get available actions for a user and resource type
 */
export function getAvailableActions(user: AuthUser | null, resourceType: string): string[] {
  const availableActions: string[] = []
  
  // Post actions
  if (resourceType === 'post') {
    if (canPerform(user, 'post:create')) availableActions.push('create')
      let resource;
      if (canPerform(user, 'post:edit', resource)) availableActions.push('edit')
    if (canPerform(user, 'post:delete', resource)) availableActions.push('delete')
    if (canPerform(user, 'post:changeStatus', resource)) availableActions.push('changeStatus')
    if (canPerform(user, 'post:assign', resource)) availableActions.push('assign')
    if (canPerform(user, 'post:complete', resource)) availableActions.push('complete')
    if (canPerform(user, 'post:finalize', resource)) availableActions.push('finalize')
  }
  
  return availableActions
}



