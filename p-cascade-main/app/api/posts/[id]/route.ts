import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { withDbRetry } from '@/lib/db-wrapper'
import { requireAuth } from '@/lib/auth/middleware'
import { toPostStatus, toPostPriority, toAuthUser } from '@/lib/api/utils'
import { successResponse, handleApiError } from '@/lib/api/error-handler'
import { PostWithAuthor, PostStatus } from '@/lib/types'
import { isValidStatusTransition, isPostLocked, getValidStatusOptions } from '@/lib/rules/status.rules'
import { trackPostView } from '@/lib/middleware/view-tracker'
import { notificationEngine } from '@/lib/services/notification.service'
import { config } from '@/lib/config'
import type { Prisma } from '@prisma/client'

/**
 * GET /api/posts/[id] - Get a single post
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth(request)

    const params = await context.params

    const post = await withDbRetry(async () => {
      return await prisma.post.findUnique({
      where: { id: params.id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar: true
          }
        }
      }
      })
    })

    if (!post) {
      throw new Error('Post not found')
    }

    // Track post view (async, non-blocking)
    if (config.features.enableNotifications) {
      trackPostView(request, params.id).catch(error => {
        console.error('View tracking failed:', error)
      })
    }

    const transformedPost: PostWithAuthor = {
      id: post.id,
      title: post.title,
      description: post.description,
      status: toPostStatus(post.status),
      images: post.images,
      authorId: post.authorId,
      createdAt: post.createdAt,
      updatedAt: post.updatedAt,
      author: toAuthUser(post.author)
    }

    if (post.priority) transformedPost.priority = toPostPriority(post.priority)
    if (post.roomNumber) transformedPost.roomNumber = post.roomNumber
    if (post.assignedTo) transformedPost.assignedTo = post.assignedTo
    if (post.assignedBy) transformedPost.assignedBy = post.assignedBy
    if (post.assignedAt) transformedPost.assignedAt = post.assignedAt
    if (post.completedBy) transformedPost.completedBy = post.completedBy
    if (post.completedAt) transformedPost.completedAt = post.completedAt
    if (post.completionNotes) transformedPost.completionNotes = post.completionNotes
    if (post.pendingFinalization !== undefined) transformedPost.pendingFinalization = post.pendingFinalization
    if (post.resolvedAt) transformedPost.resolvedAt = post.resolvedAt
    if (post.resolvedBy) transformedPost.resolvedBy = post.resolvedBy
    if (post.deletionDeadline) transformedPost.deletionDeadline = post.deletionDeadline

    return successResponse({ post: transformedPost })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * PATCH /api/posts/[id] - Update a post
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId, role } = await requireAuth(request)
    
    const params = await context.params

    // Fetch the post to check ownership
    const existingPost = await withDbRetry(async () => {
      return await prisma.post.findUnique({
        where: { id: params.id }
      })
    })

    if (!existingPost) {
      throw new Error('Post not found')
    }

    const body = await request.json()
    const { title, description, roomNumber, images, status } = body

    // Check if this is ONLY a status change
    const isStatusOnlyUpdate = 
      status !== undefined && 
      title === undefined && 
      description === undefined && 
      images === undefined && 
      roomNumber === undefined

    // If not a status-only update, check ownership and status restrictions
    if (!isStatusOnlyUpdate) {
      // For non-status updates, check if author can edit
      if (existingPost.authorId !== userId) {
        // Check if HOD/Department can edit
        if (role !== 'hod' && role !== 'department') {
          throw new Error('Forbidden: You can only edit your own posts')
        }
      } else {
        // Author trying to edit - check if post is locked
        const existingStatus = toPostStatus(existingPost.status)
        if (isPostLocked(existingStatus)) {
          throw new Error('Forbidden: Cannot edit posts that are working or resolved. Only posts with status "posted" can be edited by the author.')
        }
      }
    } else {
      // For status updates, check if user has permission (HOD or Department)
      if (role !== 'hod' && role !== 'department') {
        throw new Error('Forbidden: Only HOD and Department can change post status')
      }
    }

    // Validate title if provided
    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length === 0) {
        throw new Error('Title must be a non-empty string')
      }
      if (title.trim().length < 5) {
        throw new Error('Title must be at least 5 characters')
      }
      if (title.length > 200) {
        throw new Error('Title must be less than 200 characters')
      }
    }

    // Validate description if provided
    if (description !== undefined) {
      if (typeof description !== 'string' || description.trim().length === 0) {
        throw new Error('Description must be a non-empty string')
      }
      if (description.trim().length < 10) {
        throw new Error('Description must be at least 10 characters')
      }
      if (description.length > 2000) {
        throw new Error('Description must be less than 2000 characters')
      }
    }

    // Convert images to string array if needed
    const imageUrls = images !== undefined
      ? (Array.isArray(images) 
          ? images.filter((img): img is string => typeof img === 'string')
          : [])
      : undefined

    // Validate image URLs count
    if (imageUrls !== undefined && imageUrls.length > 3) {
      throw new Error('Maximum 3 images allowed')
    }

    // Validate status if provided
    let validatedStatus: PostStatus | undefined = undefined
    if (status !== undefined) {
      const validStatuses = ['posted', 'working', 'resolved']
      if (!validStatuses.includes(status)) {
        throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`)
      }
      
      // Type the validated status
      validatedStatus = status as PostStatus
      
      // Validate status transition
      const currentStatus = toPostStatus(existingPost.status)
      if (!isValidStatusTransition(currentStatus, validatedStatus)) {
        const validOptions = getValidStatusOptions(currentStatus)
        throw new Error(
          `Invalid status transition. Cannot change from "${currentStatus}" to "${validatedStatus}". ` +
          `Valid next statuses: ${validOptions.length > 0 ? validOptions.join(', ') : 'none (post cannot change status)'}`
        )
      }
      
      // Check if finalizing from pending (working -> resolved with pendingFinalization)
      if (
        validatedStatus === 'resolved' && 
        currentStatus === 'working' && 
        existingPost.pendingFinalization
      ) {
        // Only HOD can finalize from pending
        if (role !== 'hod') {
          throw new Error('Only HOD can finalize tasks that are pending approval')
        }
      }
    }

    // Build update data
    const updateData: Partial<Prisma.PostUpdateInput> = {}
    if (title !== undefined) updateData.title = title
    if (description !== undefined) updateData.description = description
    if (roomNumber !== undefined) updateData.roomNumber = roomNumber || null
    if (imageUrls !== undefined) updateData.images = imageUrls
    if (validatedStatus !== undefined) {
      updateData.status = validatedStatus
      
      // Handle finalization (working -> resolved with pendingFinalization)
      if (validatedStatus === 'resolved') {
        const currentStatus = toPostStatus(existingPost.status)
        
        if (currentStatus === 'working' && existingPost.pendingFinalization) {
          // HOD is finalizing - keep completedBy and completedAt from completion
          updateData.resolvedAt = new Date()
          updateData.resolvedBy = userId
          updateData.pendingFinalization = false
          
          // Preserve completion data
          if (existingPost.completedBy) {
            updateData.completedBy = existingPost.completedBy
            updateData.completedAt = existingPost.completedAt || new Date()
          }
        } else {
          // Direct resolve (no assignment workflow)
          updateData.resolvedAt = new Date()
          updateData.resolvedBy = userId
          updateData.pendingFinalization = false
        }
      } else {
        // If moving away from resolved, clear resolvedAt and resolvedBy
        // validatedStatus is 'posted' | 'working' at this point (not 'resolved')
        const currentStatus = toPostStatus(existingPost.status)
        if (currentStatus === 'resolved') {
          updateData.resolvedAt = null
          updateData.resolvedBy = null
          updateData.pendingFinalization = false
        }
      }
    }

    // Update the post
    const updatedPost = await withDbRetry(async () => {
      return await prisma.post.update({
        where: { id: params.id },
        data: updateData,
        include: {
          author: {
            select: {
            id: true,
            name: true,
            email: true,
            role: true,
            avatar: true
          }
        }
      }
      })
    })

    // Transform response
    const transformedPost: PostWithAuthor = {
      id: updatedPost.id,
      title: updatedPost.title,
      description: updatedPost.description,
      status: toPostStatus(updatedPost.status),
      images: updatedPost.images,
      authorId: updatedPost.authorId,
      createdAt: updatedPost.createdAt,
      updatedAt: updatedPost.updatedAt,
      author: toAuthUser(updatedPost.author)
    }

    if (updatedPost.priority) transformedPost.priority = toPostPriority(updatedPost.priority)
    if (updatedPost.roomNumber) transformedPost.roomNumber = updatedPost.roomNumber
    if (updatedPost.assignedTo) transformedPost.assignedTo = updatedPost.assignedTo
    if (updatedPost.assignedBy) transformedPost.assignedBy = updatedPost.assignedBy
    if (updatedPost.assignedAt) transformedPost.assignedAt = updatedPost.assignedAt
    if (updatedPost.completedBy) transformedPost.completedBy = updatedPost.completedBy
    if (updatedPost.completedAt) transformedPost.completedAt = updatedPost.completedAt
    if (updatedPost.completionNotes) transformedPost.completionNotes = updatedPost.completionNotes
    if (updatedPost.pendingFinalization !== undefined) transformedPost.pendingFinalization = updatedPost.pendingFinalization
    if (updatedPost.resolvedAt) transformedPost.resolvedAt = updatedPost.resolvedAt
    if (updatedPost.resolvedBy) transformedPost.resolvedBy = updatedPost.resolvedBy
    if (updatedPost.deletionDeadline) transformedPost.deletionDeadline = updatedPost.deletionDeadline

    // Trigger notification for status change (fire and forget)
    if (config.features.enableNotifications && validatedStatus !== undefined) {
      const currentStatus = toPostStatus(existingPost.status)
      if (currentStatus !== validatedStatus) {
        notificationEngine.notifyStatusChanged(
          params.id,
          existingPost.authorId,
          userId,
          currentStatus,
          validatedStatus,
          existingPost.title
        ).catch(error => {
          console.error('Failed to send status change notification:', error)
        })
      }
    }

    return successResponse({ post: transformedPost })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * DELETE /api/posts/[id] - Delete a post
 */
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId, role } = await requireAuth(request)
    
    const params = await context.params

    // Fetch the post to check ownership
    const post = await withDbRetry(async () => {
      return await prisma.post.findUnique({
        where: { id: params.id }
      })
    })

    if (!post) {
      throw new Error('Post not found')
    }

    // Check if user can delete this post
    if (post.authorId !== userId) {
      // Check if HOD can delete
      if (role !== 'hod') {
        throw new Error('Forbidden: You can only delete your own posts')
      }
    } else {
      // Author trying to delete - check if post is in "working" status
      const postStatus = toPostStatus(post.status)
      if (postStatus === 'working') {
        throw new Error('Forbidden: Cannot delete posts that are in "working" status. You can delete posts with status "posted" or "resolved".')
      }
      // Allow deletion for "posted" and "resolved" status
    }

    // Delete the post
    await withDbRetry(async () => {
      return await prisma.post.delete({
        where: { id: params.id }
      })
    })

    return successResponse({ message: 'Post deleted successfully' })
  } catch (error) {
    return handleApiError(error)
  }
}



