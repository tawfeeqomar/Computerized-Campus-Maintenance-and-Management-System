import { useState, useMemo, useCallback } from 'react'
import { useAuthStore } from '@/features/auth'
import { usePostsStore } from '@/features/posts'
import { filterPostsByAssignedUser, sortPostsByDate } from '@/lib/services'
import { canPerform } from '@/lib/rules'
import { formatRelativeTime } from '@/lib/utils'
import { usePostActions } from './usePostActions'
import type { Post, DisplayPost } from '@/lib/types'

interface UseAssignedPresenterProps {
  onNavigate?: (view: string) => void
}

export function useAssignedPresenter({ onNavigate }: UseAssignedPresenterProps = {}) {
  // Get data from stores
  const user = useAuthStore(state => state.user)
  const allPosts = usePostsStore(state => state.posts)
  const isLoading = usePostsStore(state => state.isLoading)
  
  // Get post actions
  const { handleDelete, handleEdit: originalHandleEdit } = usePostActions()
  const completePost = usePostsStore(state => state.completePost)
  
  // Wrap handleEdit to include onNavigate
  const handleEdit = useCallback((post: Post) => {
    originalHandleEdit(post, onNavigate)
  }, [originalHandleEdit, onNavigate])

  // Handle completion
  const handleComplete = useCallback(async (postId: string, completionNotes: string) => {
    try {
      await completePost(postId, completionNotes)
    } catch (error) {
      console.error('Failed to complete:', error)
      throw error // Let the caller handle the error (will show toast)
    }
  }, [completePost])

  // Filter posts assigned to current user
  const assignedPosts = useMemo(() => 
    user ? filterPostsByAssignedUser(allPosts, user.id) : [],
    [allPosts, user]
  )

  // Status filter - supports 'all', 'working', 'pending', 'completed'
  type FilterType = 'all' | 'working' | 'pending' | 'completed'
  const [filter, setFilter] = useState<FilterType>('all')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')

  const filteredPosts = useMemo(() => {
    let result = assignedPosts

    if (filter === 'working') {
      // Show only posts in 'working' status that are NOT pending finalization
      result = assignedPosts.filter(post => 
        post.status === 'working' && !post.pendingFinalization
      )
    } else if (filter === 'pending') {
      // Show posts pending finalization (awaiting HOD approval)
      result = assignedPosts.filter(post => 
        post.status === 'working' && post.pendingFinalization === true
      )
    } else if (filter === 'completed') {
      // Show posts that have been completed (pending finalization)
      result = assignedPosts.filter(post => 
        post.completedAt !== undefined || post.pendingFinalization === true
      )
    }

    return sortPostsByDate(result, sortOrder)
  }, [assignedPosts, filter, sortOrder])

  // Format for display
  const displayPosts = useMemo(() =>
    filteredPosts.map(post => {
      const baseDisplay: DisplayPost = {
        ...post,
        formattedDate: formatRelativeTime(post.createdAt),
        canEdit: canPerform(user, 'post:edit', post),
        canDelete: canPerform(user, 'post:delete', post),
        canChangeStatus: canPerform(user, 'post:changeStatus', post),
        canComplete: canPerform(user, 'post:complete', post)
      }

      // Conditionally add optional author display fields (only if they exist)
      if (post.author?.name) {
        baseDisplay.authorName = post.author.name
      }
      if (post.author?.avatar) {
        baseDisplay.authorAvatar = post.author.avatar
      }

      return baseDisplay
    }),
    [filteredPosts, user]
  )

  // Calculate stats
  const stats = useMemo(() => {
    const total = assignedPosts.length
    const working = assignedPosts.filter(p => 
      p.status === 'working' && !p.pendingFinalization
    ).length
    const pending = assignedPosts.filter(p => 
      p.status === 'working' && p.pendingFinalization === true
    ).length
    const completed = assignedPosts.filter(p => 
      p.completedAt !== undefined || p.pendingFinalization === true
    ).length

    return {
      total,
      working,
      pending,
      completed
    }
  }, [assignedPosts])

  return {
    posts: displayPosts,
    isLoading,
    stats,
    filter,
    setFilter,
    sortOrder,
    setSortOrder,
    handleEdit,
    handleDelete,
    handleComplete
  }
}

