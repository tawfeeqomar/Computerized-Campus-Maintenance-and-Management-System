import { useState, useMemo, useCallback } from 'react'
import { useAuthStore } from '@/features/auth'
import { usePostsStore } from '@/features/posts'
import { filterPostsByStatus, sortPostsByDate } from '@/lib/services'
import { canPerform } from '@/lib/rules'
import { formatRelativeTime } from '@/lib/utils'
import { usePostActions } from './usePostActions'
import type { PostStatus, Post } from '@/lib/types'

interface UseHomePresenterProps {
  onNavigate?: (view: string) => void
}

export function useHomePresenter({ onNavigate }: UseHomePresenterProps = {}) {
  // Get data from stores
  const user = useAuthStore(state => state.user)
  const posts = usePostsStore(state => state.posts)
  const isLoading = usePostsStore(state => state.isLoading)
  
  // Get post actions
  const { handleDelete, handleEdit: originalHandleEdit } = usePostActions()
  const changePostStatus = usePostsStore(state => state.changePostStatus)
  const assignPost = usePostsStore(state => state.assignPost)
  const completePost = usePostsStore(state => state.completePost)
  
  // Wrap handleEdit to include onNavigate
  const handleEdit = useCallback((post: Post) => {
    originalHandleEdit(post, onNavigate)
  }, [originalHandleEdit, onNavigate])

  // Handle status change  
  const handleStatusChange = useCallback(async (postId: string, status: PostStatus) => {
    try {
      await changePostStatus(postId, status)
    } catch (error) {
      console.error('Failed to change status:', error)
      alert(error instanceof Error ? error.message : 'Failed to change status')
    }
  }, [changePostStatus])

  // Handle assignment
  const handleAssign = useCallback(async (postId: string, assignedTo: string | null) => {
    try {
      await assignPost(postId, assignedTo)
    } catch (error) {
      console.error('Failed to assign:', error)
      throw error // Let the caller handle the error (will show toast)
    }
  }, [assignPost])

  // Handle completion
  const handleComplete = useCallback(async (postId: string, completionNotes: string) => {
    try {
      await completePost(postId, completionNotes)
    } catch (error) {
      console.error('Failed to complete:', error)
      throw error // Let the caller handle the error (will show toast)
    }
  }, [completePost])
  
  // Check permissions
  const canCreatePost = useMemo(() => 
    canPerform(user, 'post:create'),
    [user]
  )
  
  // Filter and sort
  const [filter, setFilter] = useState<PostStatus | 'all'>('all')
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc')
  
  const filteredPosts = useMemo(() => {
    let result = posts
    
    if (filter !== 'all') {
      result = filterPostsByStatus(result, filter)
    }
    
    return sortPostsByDate(result, sortOrder)
  }, [posts, filter, sortOrder])
  
  // Format for display
  const displayPosts = useMemo(() =>
    filteredPosts.map(post => ({
      ...post,
      formattedDate: formatRelativeTime(post.createdAt),
      canEdit: canPerform(user, 'post:edit', post),
      canDelete: canPerform(user, 'post:delete', post),
      canChangeStatus: canPerform(user, 'post:changeStatus', post),
      canAssign: canPerform(user, 'post:assign', post),
      canComplete: canPerform(user, 'post:complete', post),
      // Extract author display fields from PostWithAuthor
      authorName: post.author?.name ?? undefined,
      authorAvatar: post.author?.avatar ?? undefined
    })),
    [filteredPosts, user]
  )
  
  // Return view model
  return {
    posts: displayPosts,
    isLoading,
    canCreatePost,
    filter,
    setFilter,
    sortOrder,
    setSortOrder,
    handleEdit,
    handleDelete,
    handleStatusChange,
    handleAssign,
    handleComplete
  }
}



