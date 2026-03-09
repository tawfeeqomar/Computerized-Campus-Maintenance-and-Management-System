import type { PostStatus } from '@/lib/types'

/**
 * Valid status transitions for posts
 * Once a post moves from "posted", it cannot go back
 */
const VALID_TRANSITIONS: Record<PostStatus, PostStatus[]> = {
  'posted': ['working', 'resolved'],      // Can go to working or resolved
  'working': ['resolved'],                 // Can only go to resolved
  'resolved': []                           // Cannot transition from resolved
}

/**
 * Check if a status transition is valid
 * @param currentStatus - Current status of the post
 * @param newStatus - Desired new status
 * @returns true if transition is valid, false otherwise
 */
export function isValidStatusTransition(
  currentStatus: PostStatus,
  newStatus: PostStatus
): boolean {
  // No transition needed if same status
  if (currentStatus === newStatus) {
    return true
  }

  // Check if the transition is in the allowed list
  const allowedTransitions = VALID_TRANSITIONS[currentStatus] || []
  return allowedTransitions.includes(newStatus)
}

/**
 * Get all valid status options for a given current status
 * @param currentStatus - Current status of the post
 * @returns Array of valid next statuses
 */
export function getValidStatusOptions(currentStatus: PostStatus): PostStatus[] {
  return VALID_TRANSITIONS[currentStatus] || []
}

/**
 * Get the workflow path for a status
 * @param status - The status
 * @returns The position in the workflow (0 = posted, 1 = working, 2 = resolved)
 */
export function getStatusPosition(status: PostStatus): number {
  const positions: Record<PostStatus, number> = {
    'posted': 0,
    'working': 1,
    'resolved': 2
  }
  return positions[status]
}

/**
 * Check if a post has moved beyond the "posted" stage
 * Posts beyond "posted" cannot be edited/deleted by authors
 * @param status - Current status of the post
 * @returns true if post is beyond posted stage
 */
export function isPostLocked(status: PostStatus): boolean {
  return status !== 'posted'
}

