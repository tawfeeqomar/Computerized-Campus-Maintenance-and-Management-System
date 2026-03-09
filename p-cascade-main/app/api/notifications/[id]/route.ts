import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth/middleware'
import { successResponse, handleApiError } from '@/lib/api/error-handler'
import { notificationEngine } from '@/lib/services/notification.service'

/**
 * PATCH /api/notifications/[id] - Mark notification as read
 */
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { userId } = await requireAuth(request)
    const params = await context.params

    await notificationEngine.markAsRead(params.id, userId)

    return successResponse({ message: 'Notification marked as read' })
  } catch (error) {
    return handleApiError(error)
  }
}

