import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { withDbRetry } from '@/lib/db-wrapper'
import { requireAuth } from '@/lib/auth/middleware'
import { successResponse, handleApiError } from '@/lib/api/error-handler'
import { notificationEngine } from '@/lib/services/notification.service'
import { config } from '@/lib/config'
import { toPostStatus, toPostPriority, toAuthUser } from '@/lib/api/utils'
import { PostWithAuthor } from '@/lib/types'

/**
 * POST /api/posts/[id]/assign - Assign a post to a department user (HOD only)
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId, role } = await requireAuth(request)
    const params = await context.params

    if (role !== 'hod') {
      throw new Error('Only HOD can assign posts')
    }

    const body = await request.json()
    const { assignedTo } = body  // User ID or null to unassign

    // Validate assigned user exists and is department role if provided
    if (assignedTo) {
      const assignee = await withDbRetry(async () => {
        return await prisma.user.findUnique({
          where: { id: assignedTo },
          select: { id: true, role: true, name: true }
        })
      })
      
      if (!assignee) {
        throw new Error('Assigned user not found')
      }
      
      // Only assign to department users (assignable third-party staff)
      if (assignee.role !== 'department') {
        throw new Error('Can only assign to department staff users')
      }
    }

    // Get existing post with author
    const existingPost = await withDbRetry(async () => {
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

    if (!existingPost) {
      throw new Error('Post not found')
    }

    // Update post with assignment
    const post = await withDbRetry(async () => {
      return await prisma.post.update({
        where: { id: params.id },
        data: {
          assignedTo: assignedTo || null,
          assignedBy: assignedTo ? userId : null,
          assignedAt: assignedTo ? new Date() : null,
          status: assignedTo ? 'working' : 'posted',
          pendingFinalization: false,  // Reset when reassigned
          completedBy: null,
          completedAt: null,
          completionNotes: null
        } as any, // Type assertion needed - Prisma Client types may be cached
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

    // Notify assigned user and author
    if (config.features.enableNotifications && assignedTo) {
      notificationEngine.notifyPostAssigned(
        params.id,
        existingPost.authorId,
        assignedTo,
        userId,
        existingPost.title
      ).catch(error => {
        console.error('Failed to send assignment notification:', error)
      })
    }

    // Transform response - TypeScript type assertion needed because Prisma types may be incomplete
    const postWithAllFields = post as {
      id: string
      title: string
      description: string
      status: string
      priority: string | null
      roomNumber: string | null
      images: string[]
      authorId: string
      assignedTo: string | null
      assignedBy: string | null
      assignedAt: Date | null
      completedBy: string | null
      completedAt: Date | null
      completionNotes: string | null
      pendingFinalization: boolean
      resolvedAt: Date | null
      resolvedBy: string | null
      deletionDeadline: Date | null
      createdAt: Date
      updatedAt: Date
      author: {
        id: string
        name: string
        email: string
        role: 'student' | 'hod' | 'department'
        avatar: string | null
      }
    }

    const transformedPost: PostWithAuthor = {
      id: postWithAllFields.id,
      title: postWithAllFields.title,
      description: postWithAllFields.description,
      status: toPostStatus(postWithAllFields.status),
      images: postWithAllFields.images,
      authorId: postWithAllFields.authorId,
      createdAt: postWithAllFields.createdAt,
      updatedAt: postWithAllFields.updatedAt,
      author: toAuthUser(postWithAllFields.author)
    }

    // Conditionally add optional properties only when they have values
    if (postWithAllFields.priority) transformedPost.priority = toPostPriority(postWithAllFields.priority)
    if (postWithAllFields.roomNumber) transformedPost.roomNumber = postWithAllFields.roomNumber
    if (postWithAllFields.assignedTo) transformedPost.assignedTo = postWithAllFields.assignedTo
    if (postWithAllFields.assignedBy) transformedPost.assignedBy = postWithAllFields.assignedBy
    if (postWithAllFields.assignedAt) transformedPost.assignedAt = postWithAllFields.assignedAt
    if (postWithAllFields.resolvedAt) transformedPost.resolvedAt = postWithAllFields.resolvedAt
    if (postWithAllFields.resolvedBy) transformedPost.resolvedBy = postWithAllFields.resolvedBy
    if (postWithAllFields.deletionDeadline) transformedPost.deletionDeadline = postWithAllFields.deletionDeadline
    if (postWithAllFields.pendingFinalization !== undefined) transformedPost.pendingFinalization = postWithAllFields.pendingFinalization

    return successResponse({ post: transformedPost })
  } catch (error) {
    return handleApiError(error)
  }
}

