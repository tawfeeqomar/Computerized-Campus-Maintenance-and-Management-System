import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth/middleware'
import { successResponse, handleApiError } from '@/lib/api/error-handler'
import { notificationEngine } from '@/lib/services/notification.service'

/**
 * POST /api/notifications/read-all - Mark all as read
 */
export async function POST(request: NextRequest) {
  try {
    const { userId } = await requireAuth(request)

    await notificationEngine.markAllAsRead(userId)

    return successResponse({ message: 'All notifications marked as read' })
  } catch (error) {
    return handleApiError(error)
  }
}

