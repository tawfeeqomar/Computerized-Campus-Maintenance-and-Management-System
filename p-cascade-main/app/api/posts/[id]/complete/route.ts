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
 * POST /api/posts/[id]/complete - Submit completion (assigned department user only)
 * Status remains "working" with pendingFinalization flag set
 */
export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await requireAuth(request)
    const params = await context.params

    const body = await request.json()
    const { completionNotes } = body

    const post = await withDbRetry(async () => {
      const existing = await prisma.post.findUnique({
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

      if (!existing) {
        throw new Error('Post not found')
      }

      if (existing.assignedTo !== userId) {
        throw new Error('Only the assigned person can complete this task')
      }

      if (existing.status !== 'working') {
        throw new Error('Can only complete tasks that are in working status')
      }

      if (existing.pendingFinalization) {
        throw new Error('Completion already submitted. Waiting for HOD approval.')
      }

      return await prisma.post.update({
        where: { id: params.id },
        data: {
          completionNotes: completionNotes?.trim() || null,
          completedBy: userId,
          completedAt: new Date(),
          pendingFinalization: true
          // Status remains 'working' until HOD finalizes
        },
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

    // Notify HOD about pending finalization
    if (config.features.enableNotifications) {
      // Find HOD users to notify
      const hodUsers = await withDbRetry(async () => {
        return await prisma.user.findMany({
          where: { role: 'hod' },
          select: { id: true }
        })
      })

      await Promise.all(
        hodUsers.map(hod =>
          notificationEngine.notifyPostPendingFinalization(
            params.id,
            post.authorId,
            userId,
            hod.id,
            post.title
          ).catch(error => {
            console.error('Failed to send pending finalization notification:', error)
          })
        )
      )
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
    if (postWithAllFields.completedBy) transformedPost.completedBy = postWithAllFields.completedBy
    if (postWithAllFields.completedAt) transformedPost.completedAt = postWithAllFields.completedAt
    if (postWithAllFields.completionNotes) transformedPost.completionNotes = postWithAllFields.completionNotes
    if (postWithAllFields.resolvedAt) transformedPost.resolvedAt = postWithAllFields.resolvedAt
    if (postWithAllFields.resolvedBy) transformedPost.resolvedBy = postWithAllFields.resolvedBy
    if (postWithAllFields.deletionDeadline) transformedPost.deletionDeadline = postWithAllFields.deletionDeadline
    if (postWithAllFields.pendingFinalization !== undefined) transformedPost.pendingFinalization = postWithAllFields.pendingFinalization

    return successResponse({ post: transformedPost })
  } catch (error) {
    return handleApiError(error)
  }
}

