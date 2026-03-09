'use client'

import { useState, useEffect } from 'react'
import { Bell } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem
} from '@/components/ui/dropdown-menu'
import { NotificationBadge } from './NotificationBadge'
import { useNotificationStore } from '@/lib/notifications/store'

/**
 * Format relative time (simple version without date-fns)
 */
function formatRelativeTime(date: Date): string {
  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const seconds = Math.floor(diff / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days}d ago`
  if (hours > 0) return `${hours}h ago`
  if (minutes > 0) return `${minutes}m ago`
  return 'Just now'
}

/**
 * Notification Button with Dropdown
 * Shows bell icon with red badge when there are unread notifications
 */
export function NotificationButton() {
  const { hasUnread, notifications, markAsRead, markAllAsRead } = useNotificationStore()
  const [open, setOpen] = useState(false)

  // Mark all as read when dropdown opens
  useEffect(() => {
    if (open && hasUnread) {
      // Mark all as read when user opens dropdown
      markAllAsRead()
      
      // Also mark as read on server
      const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
      if (token) {
        fetch('/api/notifications/read-all', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`
          }
        }).catch(console.error)
      }
    }
  }, [open, hasUnread, markAllAsRead])

  const handleNotificationClick = (notificationId: string, actionUrl?: string) => {
    markAsRead(notificationId)
    
    // Mark as read on server
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    if (token) {
      fetch(`/api/notifications/${notificationId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      }).catch(console.error)
    }

    // Navigate to action URL if provided
    if (actionUrl) {
      window.location.href = actionUrl
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          <NotificationBadge hasUnread={hasUnread} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 max-h-[500px] overflow-y-auto">
        <div className="p-2 border-b">
          <h3 className="font-semibold text-sm">Notifications</h3>
        </div>
        
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <p className="text-sm">No notifications</p>
          </div>
        ) : (
          <div className="divide-y">
            {notifications.map((notification) => (
              <DropdownMenuItem
                key={notification.id}
                className={`cursor-pointer p-3 ${!notification.read ? 'bg-blue-50' : ''}`}
                onClick={() => handleNotificationClick(notification.id, notification.actionUrl || undefined)}
              >
                <div className="flex items-start gap-2 w-full">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{notification.title}</p>
                    <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {formatRelativeTime(notification.createdAt)}
                    </p>
                  </div>
                  {!notification.read && (
                    <div className="h-2 w-2 rounded-full bg-blue-500 mt-2 flex-shrink-0" />
                  )}
                </div>
              </DropdownMenuItem>
            ))}
          </div>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

