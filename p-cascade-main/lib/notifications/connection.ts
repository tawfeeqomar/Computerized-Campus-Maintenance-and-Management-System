'use client'

import { useNotificationStore } from './store'
import { Notification } from '@/lib/types'

/**
 * SSE Connection Manager
 * Manages single SSE connection per user
 */
class NotificationConnection {
  private eventSource: EventSource | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 10
  private reconnectDelay = 1000 // Start with 1 second
  private reconnectTimer: NodeJS.Timeout | null = null
  private heartbeatTimer: NodeJS.Timeout | null = null

  /**
   * Connect to SSE endpoint
   */
  connect(token: string): void {
    // Close existing connection if any
    this.disconnect()

    try {
      // Create EventSource connection with token in query
      // Note: EventSource doesn't support custom headers, so we pass token in URL
      const url = `/api/notifications/stream?token=${encodeURIComponent(token)}`
      this.eventSource = new EventSource(url, {
        withCredentials: true
      })

      // Update connection state
      useNotificationStore.getState().setConnected(true)
      useNotificationStore.getState().setConnectionError(null)

      // Handle messages
      this.eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data)

          if (data.type === 'notification') {
            const notificationData = data.data
            const notification: Notification = {
              id: notificationData.id,
              userId: notificationData.userId,
              type: notificationData.type,
              title: notificationData.title,
              message: notificationData.message,
              data: notificationData.data,
              read: notificationData.read,
              ...(notificationData.readAt && { readAt: new Date(notificationData.readAt) }),
              channel: notificationData.channel,
              priority: notificationData.priority,
              ...(notificationData.actionUrl && { actionUrl: notificationData.actionUrl }),
              ...(notificationData.postId && { postId: notificationData.postId }),
              createdAt: new Date(notificationData.createdAt)
            }
            useNotificationStore.getState().addNotification(notification)
          } else if (data.type === 'connected') {
            // Connection established
            this.reconnectAttempts = 0
            this.reconnectDelay = 1000
          } else if (data.type === 'heartbeat') {
            // Heartbeat received - connection alive
            // No action needed, just confirms connection
          }
        } catch (error) {
          console.error('Failed to parse SSE message:', error)
        }
      }

      // Handle errors
      this.eventSource.onerror = () => {
        if (this.eventSource?.readyState === EventSource.CLOSED) {
          // Connection closed, attempt reconnect
          useNotificationStore.getState().setConnected(false)
          this.scheduleReconnect(token)
        }
      }

      // Handle open
      this.eventSource.onopen = () => {
        this.reconnectAttempts = 0
        this.reconnectDelay = 1000
        useNotificationStore.getState().setConnected(true)
      }
    } catch (error) {
      console.error('Failed to create SSE connection:', error)
      useNotificationStore.getState().setConnectionError('Failed to connect')
      this.scheduleReconnect(token)
    }
  }

  /**
   * Schedule reconnection with exponential backoff
   */
  private scheduleReconnect(token: string): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      useNotificationStore.getState().setConnectionError('Max reconnection attempts reached')
      return
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
    }

    this.reconnectTimer = setTimeout(() => {
      this.reconnectAttempts++
      this.reconnectDelay = Math.min(this.reconnectDelay * 2, 60000) // Max 60 seconds
      this.connect(token)
    }, this.reconnectDelay)
  }

  /**
   * Disconnect from SSE endpoint
   */
  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close()
      this.eventSource = null
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }

    if (this.heartbeatTimer) {
      clearTimeout(this.heartbeatTimer)
      this.heartbeatTimer = null
    }

    useNotificationStore.getState().setConnected(false)
    this.reconnectAttempts = 0
    this.reconnectDelay = 1000
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.eventSource !== null && this.eventSource.readyState === EventSource.OPEN
  }
}

// Singleton instance
export const notificationConnection = new NotificationConnection()

