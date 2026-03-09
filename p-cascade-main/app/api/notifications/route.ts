import { NextRequest } from 'next/server'
import prisma from '@/lib/db'
import { requireAuth } from '@/lib/auth/middleware'
import { successResponse, handleApiError } from '@/lib/api/error-handler'
import { notificationEngine } from '@/lib/services/notification.service'
import type { Prisma } from '@prisma/client'

/**
 * GET /api/notifications - Get user notifications
 */
export async function GET(request: NextRequest) {
  try {
    const { userId } = await requireAuth(request)

    const url = new URL(request.url)
    const limit = parseInt(url.searchParams.get('limit') || '50')
    const offset = parseInt(url.searchParams.get('offset') || '0')
    const unreadOnly = url.searchParams.get('unread') === 'true'

    const where: Prisma.NotificationWhereInput = {
      userId,
      ...(unreadOnly && { read: false })
    }

    const [notifications, total] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset
      }),
      prisma.notification.count({ where })
    ])

    const unreadCount = await notificationEngine.getUnreadCount(userId)

    return successResponse({
      notifications,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total
      },
      unreadCount
    })
  } catch (error) {
    return handleApiError(error)
  }
}

