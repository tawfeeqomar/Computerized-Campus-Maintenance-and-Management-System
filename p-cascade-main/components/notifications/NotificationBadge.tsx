'use client'

interface NotificationBadgeProps {
  hasUnread: boolean
}

/**
 * Notification Badge - Red dot indicator
 * Shows red dot when there are unread notifications
 */
export function NotificationBadge({ hasUnread }: NotificationBadgeProps) {
  if (!hasUnread) return null

  return (
    <span
      className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-red-500 border-2 border-white animate-pulse"
      aria-label="You have unread notifications"
    />
  )
}

