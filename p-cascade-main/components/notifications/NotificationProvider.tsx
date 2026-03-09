'use client'

import { useEffect } from 'react'
import { useAuthStore } from '@/features/auth/store'
import { notificationConnection } from '@/lib/notifications/connection'
import { useNotificationStore } from '@/lib/notifications/store'
import { config } from '@/lib/config'

interface NotificationProviderProps {
  children: React.ReactNode
}

/**
 * Notification Provider
 * Manages SSE connection lifecycle
 */
export function NotificationProvider({ children }: NotificationProviderProps) {
  const user = useAuthStore((state) => state.user)
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  // Fetch notifications from API
  const fetchNotifications = async () => {
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
      if (!token) return

      const response = await fetch('/api/notifications?limit=20', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.data) {
          const notifications = data.data.notifications.map((n: any) => ({
            ...n,
            createdAt: new Date(n.createdAt),
            readAt: n.readAt ? new Date(n.readAt) : undefined
          }))
          useNotificationStore.getState().setNotifications(notifications)
        }
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error)
    }
  }

  useEffect(() => {
    // Only connect if feature is enabled and user is authenticated
    if (!config.features.enableNotifications) return
    if (!isAuthenticated || !user) return

    // Get token from localStorage
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (!token) return

    // Connect to SSE
    notificationConnection.connect(token)

    // Fetch initial notifications
    fetchNotifications()

    // Cleanup on unmount or logout
    return () => {
      notificationConnection.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, user])

  return <>{children}</>
}

