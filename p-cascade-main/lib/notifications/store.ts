import { create } from 'zustand'
import { Notification } from '@/lib/types'

interface NotificationState {
  hasUnread: boolean
  notifications: Notification[]
  isConnected: boolean
  connectionError: string | null
  
  // Actions
  setHasUnread: (hasUnread: boolean) => void
  addNotification: (notification: Notification) => void
  markAsRead: (notificationId: string) => void
  markAllAsRead: () => void
  setNotifications: (notifications: Notification[]) => void
  setConnected: (connected: boolean) => void
  setConnectionError: (error: string | null) => void
  clearNotifications: () => void
}

export const useNotificationStore = create<NotificationState>((set) => ({
  // Initial state
  hasUnread: false,
  notifications: [],
  isConnected: false,
  connectionError: null,

  // Actions
  setHasUnread: (hasUnread) => set({ hasUnread }),

  addNotification: (notification) => set((state) => {
    // Check if notification already exists (avoid duplicates)
    const exists = state.notifications.some(n => n.id === notification.id)
    if (exists) return state

    return {
      notifications: [notification, ...state.notifications],
      hasUnread: true
    }
  }),

  markAsRead: (notificationId) => set((state) => {
    const updated = state.notifications.map(n =>
      n.id === notificationId ? { ...n, read: true, readAt: new Date() } : n
    )
    const hasUnread = updated.some(n => !n.read)
    return {
      notifications: updated,
      hasUnread
    }
  }),

  markAllAsRead: () => set((state) => ({
    notifications: state.notifications.map(n => ({
      ...n,
      read: true,
      readAt: new Date()
    })),
    hasUnread: false
  })),

  setNotifications: (notifications) => {
    const hasUnread = notifications.some(n => !n.read)
    set({ notifications, hasUnread })
  },

  setConnected: (connected) => set({ isConnected: connected, connectionError: null }),

  setConnectionError: (error) => set({ connectionError: error, isConnected: false }),

  clearNotifications: () => set({
    notifications: [],
    hasUnread: false
  })
}))

