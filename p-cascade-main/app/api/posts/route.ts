import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { withDbRetry } from '@/lib/db-wrapper'
import { requireAuth } from '@/lib/auth/middleware'
import { toPostStatus, toPostPriority, toAuthUser } from '@/lib/api/utils'
import { successResponse, handleApiError } from '@/lib/api/error-handler'
import { PostWithAuthor } from '@/lib/types'
import { notificationEngine } from '@/lib/services/notification.service'
import { config } from '@/lib/config'

/**
 * GET /api/posts - Get all posts
 */
export async function GET(request: NextRequest) {
  try {
    // Require authentication
    await requireAuth(request)

    // Fetch posts from database with retry logic
    const posts = await withDbRetry(async () => {
      return await prisma.post.findMany({
      orderBy: {
        createdAt: 'desc'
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

    // Type for Prisma post result with author included
    type PostWithAuthorRaw = {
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

    // Transform posts to match TypeScript interface
    const transformedPosts: PostWithAuthor[] = posts.map((post: PostWithAuthorRaw) => {
      const transformed: PostWithAuthor = {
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
      
      if (post.priority) transformed.priority = toPostPriority(post.priority)
      if (post.roomNumber) transformed.roomNumber = post.roomNumber
      if (post.assignedTo) transformed.assignedTo = post.assignedTo
      if (post.assignedBy) transformed.assignedBy = post.assignedBy
      if (post.assignedAt) transformed.assignedAt = post.assignedAt
      if (post.completedBy) transformed.completedBy = post.completedBy
      if (post.completedAt) transformed.completedAt = post.completedAt
      if (post.completionNotes) transformed.completionNotes = post.completionNotes
      if (post.pendingFinalization) transformed.pendingFinalization = post.pendingFinalization
      if (post.resolvedAt) transformed.resolvedAt = post.resolvedAt
      if (post.resolvedBy) transformed.resolvedBy = post.resolvedBy
      if (post.deletionDeadline) transformed.deletionDeadline = post.deletionDeadline
      
      return transformed
    })

    return successResponse({ posts: transformedPosts })
  } catch (error) {
    return handleApiError(error)
  }
}

/**
 * POST /api/posts - Create a new post
 */
export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const { userId } = await requireAuth(request)

    const body = await request.json()
    const { title, description, roomNumber, images } = body

    // Validate input
    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      throw new Error('Title is required and must be a non-empty string')
    }
    
    if (!description || typeof description !== 'string' || description.trim().length === 0) {
      throw new Error('Description is required and must be a non-empty string')
    }
    
    // Validate title length
    if (title.trim().length < 5) {
      throw new Error('Title must be at least 5 characters')
    }
    
    if (title.length > 200) {
      throw new Error('Title must be less than 200 characters')
    }
    
    // Validate description length
    if (description.trim().length < 10) {
      throw new Error('Description must be at least 10 characters')
    }
    
    if (description.length > 2000) {
      throw new Error('Description must be less than 2000 characters')
    }

    // Validate room number if provided
    if (roomNumber && typeof roomNumber !== 'string') {
      throw new Error('Room number must be a string')
    }

    // Convert images to string array if needed (File[] -> string[])
    const imageUrls = Array.isArray(images) 
      ? images.filter((img): img is string => typeof img === 'string')
      : []
      
    // Validate image URLs count
    if (imageUrls.length > 3) {
      throw new Error('Maximum 3 images allowed')
    }

    // Create post in database with retry logic
    const post = await withDbRetry(async () => {
      return await prisma.post.create({
      data: {
        title,
        description,
        status: 'posted',
        roomNumber: roomNumber || null,
        images: imageUrls,
        authorId: userId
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

    // Transform post to match TypeScript interface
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
    if (post.resolvedAt) transformedPost.resolvedAt = post.resolvedAt
    if (post.resolvedBy) transformedPost.resolvedBy = post.resolvedBy
    if (post.deletionDeadline) transformedPost.deletionDeadline = post.deletionDeadline

    // Trigger notification for post creation (fire and forget)
    if (config.features.enableNotifications) {
      notificationEngine.notifyPostCreated(
        post.id,
        userId,
        post.title
      ).catch(error => {
        console.error('Failed to send post creation notification:', error)
      })
    }

    return successResponse({ post: transformedPost }, 201)
  } catch (error) {
    return handleApiError(error)
  }
}



