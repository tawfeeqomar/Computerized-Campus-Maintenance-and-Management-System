import prisma from '@/lib/db'
import { NotificationType, NotificationChannel, NotificationPriority, PostStatus, UserRole } from '@/lib/types'

export interface NotificationData {
  postId?: string
  actorId?: string
  actorName?: string
  previousStatus?: PostStatus
  newStatus?: PostStatus
  postTitle?: string
  viewerId?: string
  viewerRole?: UserRole
  viewerName?: string
  authorId?: string
  [key: string]: any
}

export interface CreateNotificationParams {
  userId: string
  type: NotificationType
  title: string
  message: string
  data?: NotificationData
  channel?: NotificationChannel
  priority?: NotificationPriority
  postId?: string
  actionUrl?: string
}

class NotificationEngine {
  /**
   * Create and send a notification
   */
  async notify(params: CreateNotificationParams): Promise<void> {
    try {
      // Get user preferences
      const preferences = await this.getUserPreferences(params.userId)
      
      // Check if user wants this notification type in this channel
      if (!this.shouldSendNotification(params.type, params.channel || 'IN_APP', preferences)) {
        return
      }

      // Check quiet hours
      if (this.isQuietHours(preferences)) {
        if (params.priority !== 'URGENT') {
          return // Skip non-urgent notifications during quiet hours
        }
      }

      // Create notification record
      const notification = await prisma.notification.create({
        data: {
          userId: params.userId,
          type: params.type,
          title: params.title,
          message: params.message,
          data: params.data || {},
          channel: params.channel || 'IN_APP',
          priority: params.priority || 'NORMAL',
          actionUrl: params.actionUrl,
          postId: params.postId
        }
      })

      // Broadcast to SSE connection if exists (handled in SSE endpoint)
      // The SSE endpoint will pick up new notifications from connection pool

    } catch (error) {
      // Silent failure - don't break app if notification fails
      console.error('Notification creation failed:', error)
    }
  }

  /**
   * Smart notification: Automatically determine who to notify and what to send
   */
  async notifyPostCreated(postId: string, authorId: string, postTitle: string): Promise<void> {
    await this.notify({
      userId: authorId,
      type: 'POST_CREATED',
      title: 'New Post Created',
      message: `Your post "${postTitle}" has been created successfully.`,
      data: { postId, postTitle },
      priority: 'NORMAL',
      postId,
      actionUrl: `/posts/${postId}`
    })
  }

  /**
   * Smart notification: Post viewed by department
   */
  async notifyPostViewed(
    postId: string, 
    authorId: string, 
    viewerId: string, 
    viewerRole: UserRole,
    postTitle: string
  ): Promise<void> {
    // Only notify if viewer is HOD or Department (not the author)
    if (viewerId === authorId) return
    if (viewerRole !== 'hod' && viewerRole !== 'department') return

    try {
      // Get viewer name
      const viewer = await prisma.user.findUnique({
        where: { id: viewerId },
        select: { name: true, role: true }
      })

      const viewerLabel = viewerRole === 'department' ? 'Department' : 
                         viewerRole === 'hod' ? 'HOD' : 'Someone'

      await this.notify({
        userId: authorId,
        type: 'POST_VIEWED',
        title: 'Post Viewed',
        message: `Your post "${postTitle}" has been viewed by ${viewerLabel}.`,
        data: {
          postId,
          postTitle,
          viewerId,
          viewerRole,
          viewerName: viewer?.name,
          authorId
        },
        priority: 'LOW',
        postId,
        actionUrl: `/posts/${postId}`
      })
    } catch (error) {
      console.error('Failed to notify post viewed:', error)
    }
  }

  /**
   * Smart notification: Status changed
   */
  async notifyStatusChanged(
    postId: string,
    authorId: string,
    actorId: string,
    previousStatus: PostStatus,
    newStatus: PostStatus,
    postTitle: string
  ): Promise<void> {
    try {
      const actor = await prisma.user.findUnique({
        where: { id: actorId },
        select: { name: true, role: true }
      })

      const statusLabels: Record<PostStatus, string> = {
        posted: 'Posted',
        working: 'In Progress',
        resolved: 'Resolved'
      }
      const from = statusLabels[previousStatus] || previousStatus
      const to = statusLabels[newStatus] || newStatus
      const by = actor?.name || 'Someone'

      const priority = newStatus === 'resolved' ? 'HIGH' : 'NORMAL'

      await this.notify({
        userId: authorId,
        type: 'POST_STATUS_CHANGED',
        title: 'Status Updated',
        message: `Your post "${postTitle}" status changed from "${from}" to "${to}" by ${by}.`,
        data: {
          postId,
          postTitle,
          previousStatus,
          newStatus,
          actorId,
          actorName: actor?.name
        },
        priority,
        postId,
        actionUrl: `/posts/${postId}`
      })
    } catch (error) {
      console.error('Failed to notify status changed:', error)
    }
  }

  /**
   * Smart notification: Post assigned to department user
   */
  async notifyPostAssigned(
    postId: string,
    authorId: string,
    assignedToUserId: string,
    assignedByUserId: string,
    postTitle: string
  ): Promise<void> {
    try {
      const [assignedTo, assignedBy] = await Promise.all([
        prisma.user.findUnique({ where: { id: assignedToUserId }, select: { name: true } }),
        prisma.user.findUnique({ where: { id: assignedByUserId }, select: { name: true } })
      ])

      // Notify assigned person
      await this.notify({
        userId: assignedToUserId,
        type: 'POST_ASSIGNED',
        title: 'Task Assigned',
        message: `You have been assigned to: "${postTitle}"`,
        data: { postId, postTitle, assignedBy: assignedBy?.name },
        priority: 'HIGH',
        postId,
        actionUrl: `/posts/${postId}`
      })

      // Notify author
      await this.notify({
        userId: authorId,
        type: 'POST_ASSIGNED',
        title: 'Your Post Has Been Assigned',
        message: `"${postTitle}" has been assigned to ${assignedTo?.name || 'a team member'}`,
        data: { postId, postTitle, assignedTo: assignedTo?.name },
        priority: 'NORMAL',
        postId,
        actionUrl: `/posts/${postId}`
      })
    } catch (error) {
      console.error('Failed to notify post assignment:', error)
    }
  }

  /**
   * Smart notification: HOD when completion is pending finalization
   */
  async notifyPostPendingFinalization(
    postId: string,
    authorId: string,
    completedByUserId: string,
    hodUserId: string,
    postTitle: string
  ): Promise<void> {
    try {
      const completedBy = await prisma.user.findUnique({
        where: { id: completedByUserId },
        select: { name: true }
      })

      await this.notify({
        userId: hodUserId,
        type: 'POST_PENDING_FINALIZATION',
        title: 'Completion Pending Approval',
        message: `"${postTitle}" has been completed by ${completedBy?.name || 'assigned person'} and is awaiting your approval.`,
        data: { postId, postTitle, completedBy: completedBy?.name },
        priority: 'HIGH',
        postId,
        actionUrl: `/posts/${postId}`
      })
    } catch (error) {
      console.error('Failed to notify pending finalization:', error)
    }
  }

  /**
   * Get user notification preferences
   */
  private async getUserPreferences(userId: string) {
    try {
      return await prisma.notificationPreference.findUnique({
        where: { userId }
      })
    } catch (error) {
      return null
    }
  }

  /**
   * Check if notification should be sent
   */
  private shouldSendNotification(
    type: NotificationType,
    channel: NotificationChannel,
    preferences: any
  ): boolean {
    if (!preferences) return true // Default to true if no preferences

    const channelPrefix = channel.toLowerCase()
    const typeKey = this.getPreferenceKey(type, channelPrefix)

    return preferences[typeKey] !== false
  }

  /**
   * Map notification type to preference key
   */
  private getPreferenceKey(type: NotificationType, channel: string): string {
    const typeMap: Record<NotificationType, string> = {
      POST_CREATED: 'postCreated',
      POST_VIEWED: 'postViewed',
      POST_STATUS_CHANGED: 'statusChanged',
      POST_ASSIGNED: 'postAssigned',
      POST_COMPLETED: 'postCompleted',
      POST_PENDING_FINALIZATION: 'postPendingFinalization',
      POST_RESOLVED: 'postResolved',
      POST_COMMENTED: 'postCommented',
      POST_UPDATED: 'postUpdated',
      POST_DELETED: 'postDeleted',
      USER_MENTIONED: 'userMentioned',
      ASSIGNMENT_REMINDER: 'assignmentReminder',
      RESOLUTION_REMINDER: 'resolutionReminder'
    }

    const typeKey = typeMap[type] || ''
    return `${channel}${typeKey.charAt(0).toUpperCase() + typeKey.slice(1)}`
  }

  /**
   * Check if currently in quiet hours
   */
  private isQuietHours(preferences: any): boolean {
    if (!preferences?.quietHoursEnabled) return false
    
    const now = new Date()
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`
    
    const start = preferences.quietHoursStart || '22:00'
    const end = preferences.quietHoursEnd || '08:00'

    if (start > end) {
      // Overnight quiet hours (e.g., 22:00 - 08:00)
      return currentTime >= start || currentTime < end
    } else {
      return currentTime >= start && currentTime < end
    }
  }

  /**
   * Get unread count for user
   */
  async getUnreadCount(userId: string): Promise<number> {
    try {
      return await prisma.notification.count({
        where: {
          userId,
          read: false
        }
      })
    } catch (error) {
      return 0
    }
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string, userId: string): Promise<void> {
    try {
      await prisma.notification.updateMany({
        where: {
          id: notificationId,
          userId // Ensure user owns this notification
        },
        data: {
          read: true,
          readAt: new Date()
        }
      })
    } catch (error) {
      console.error('Failed to mark notification as read:', error)
    }
  }

  /**
   * Mark all as read
   */
  async markAllAsRead(userId: string): Promise<void> {
    try {
      await prisma.notification.updateMany({
        where: {
          userId,
          read: false
        },
        data: {
          read: true,
          readAt: new Date()
        }
      })
    } catch (error) {
      console.error('Failed to mark all as read:', error)
    }
  }
}

export const notificationEngine = new NotificationEngine()

