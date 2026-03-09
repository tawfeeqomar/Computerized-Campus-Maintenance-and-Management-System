import { NextRequest } from 'next/server'
import { requireAuth } from '@/lib/auth/middleware'
import { connectionPool } from '@/lib/notifications/connection-pool'
import prisma from '@/lib/db'

/**
 * GET /api/notifications/stream - SSE stream for real-time notifications
 */
export async function GET(request: NextRequest) {
  try {
    // Authenticate user
    // Support both Authorization header and query parameter (for SSE)
    const url = new URL(request.url)
    const tokenFromQuery = url.searchParams.get('token')
    
    // If token in query, add to headers temporarily for auth
    if (tokenFromQuery && !request.headers.get('Authorization')) {
      request.headers.set('Authorization', `Bearer ${tokenFromQuery}`)
    }
    
    const { userId } = await requireAuth(request)

    // Create SSE stream
    const encoder = new TextEncoder()
    const stream = new ReadableStream({
      start(controller) {
        // Send initial connection message
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: 'connected', userId })}\n\n`)
        )

        // Add connection to pool
        connectionPool.add(userId, controller)

        // Poll for new notifications every 2 seconds
        let lastCheck = new Date()
        const intervalId = setInterval(async () => {
          try {
            // Check for new notifications
            const newNotifications = await prisma.notification.findMany({
              where: {
                userId,
                read: false,
                createdAt: {
                  gt: lastCheck
                }
              },
              orderBy: { createdAt: 'desc' },
              take: 10
            })

            if (newNotifications.length > 0) {
              for (const notification of newNotifications) {
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({
                      type: 'notification',
                      data: notification
                    })}\n\n`
                  )
                )
              }
              lastCheck = new Date()
            }

            // Send heartbeat
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  type: 'heartbeat',
                  timestamp: new Date().toISOString()
                })}\n\n`
              )
            )
            connectionPool.updateHeartbeat(userId)
          } catch (error) {
            console.error('SSE polling error:', error)
            // Close connection on error
            clearInterval(intervalId)
            connectionPool.remove(userId)
            controller.close()
          }
        }, 2000)

        // Handle client disconnect
        request.signal.addEventListener('abort', () => {
          clearInterval(intervalId)
          connectionPool.remove(userId)
          controller.close()
        })
      }
    })

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no'
      }
    })
  } catch (error) {
    console.error('SSE connection error:', error)
    return new Response(
      JSON.stringify({ error: 'Failed to establish SSE connection' }),
      {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      }
    )
  }
}

