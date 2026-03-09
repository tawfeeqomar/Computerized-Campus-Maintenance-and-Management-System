import { useState, useMemo, useCallback } from 'react'
import { useAuthStore } from '@/features/auth'
import { usePostsStore } from '@/features/posts'
import { filterPostsByUser, filterPostsByStatus, sortPostsByDate } from '@/lib/services'
import { canPerform } from '@/lib/rules'
import { formatRelativeTime } from '@/lib/utils'
import { usePostActions } from './usePostActions'
import type { PostStatus, Post } from '@/lib/types'

interface UseMyIssuesPresenterProps {
  onNavigate?: (view: string) => void
}

export function useMyIssuesPresenter({ onNavigate }: UseMyIssuesPresenterProps = {}) {
  // Get data
  const user = useAuthStore(state => state.user)
  const allPosts = usePostsStore(state => state.posts)
  
  // Get post actions
  const { handleDelete, handleEdit: originalHandleEdit } = usePostActions()
  
  // Wrap handleEdit to include onNavigate
  const handleEdit = useCallback((post: Post) => {
    originalHandleEdit(post, onNavigate)
  }, [originalHandleEdit, onNavigate])
  
  // Filter user's posts
  const userPosts = useMemo(() => 
    user ? filterPostsByUser(allPosts, user.id) : [],
    [allPosts, user]
  )
  
  // Group by status
  const [activeTab, setActiveTab] = useState<PostStatus | 'all'>('all')
  
  const filteredPosts = useMemo(() => {
    if (activeTab === 'all') return userPosts
    return filterPostsByStatus(userPosts, activeTab)
  }, [userPosts, activeTab])
  
  const sortedPosts = useMemo(() => 
    sortPostsByDate(filteredPosts, 'desc'),
    [filteredPosts]
  )
  
  const displayPosts = useMemo(() => 
    sortedPosts.map(post => ({
      ...post,
      formattedDate: formatRelativeTime(post.createdAt),
      canEdit: canPerform(user, 'post:edit', post),
      canDelete: canPerform(user, 'post:delete', post)
    })),
    [sortedPosts, user]
  )
  
  // Calculate stats
  const stats = useMemo(() => {
    const totalPosts = userPosts.length
    const posted = userPosts.filter(p => p.status === 'posted').length
    const working = userPosts.filter(p => p.status === 'working').length
    const resolved = userPosts.filter(p => p.status === 'resolved').length
    
    return {
      totalPosts,
      posted,
      working,
      resolved
    }
  }, [userPosts])
  
  return {
    posts: displayPosts,
    stats,
    activeTab,
    setActiveTab,
    handleEdit,
    handleDelete
  }
}



