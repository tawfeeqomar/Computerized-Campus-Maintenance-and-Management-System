import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { notificationEngine } from '@/lib/services/notification.service'
import { requireAuth } from '@/lib/auth/middleware'

/**
 * Track post views and trigger notifications
 * This is called asynchronously and doesn't block the main request
 */
export async function trackPostView(request: NextRequest, postId: string): Promise<void> {
  try {
    const authResult = await requireAuth(request)
    const viewerId = authResult.userId
    const viewerRole = authResult.role

    // Get post info
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: {
        id: true,
        title: true,
        authorId: true
      }
    })

    if (!post) return

    // Check if already viewed by this user
    const existingView = await prisma.postView.findUnique({
      where: {
        postId_viewedBy: {
          postId,
          viewedBy: viewerId
        }
      }
    })

    if (existingView) return // Already viewed

    // Record view
    await prisma.postView.create({
      data: {
        postId,
        viewedBy: viewerId
      }
    })

    // Trigger notification only if viewer is HOD or Department
    if (viewerRole === 'hod' || viewerRole === 'department') {
      // Fire and forget - don't wait for notification
      notificationEngine.notifyPostViewed(
        postId,
        post.authorId,
        viewerId,
        viewerRole,
        post.title
      ).catch(error => {
        console.error('Failed to send post viewed notification:', error)
      })
    }
  } catch (error) {
    // Silently fail - view tracking shouldn't break the app
    console.error('View tracking error:', error)
  }
}

