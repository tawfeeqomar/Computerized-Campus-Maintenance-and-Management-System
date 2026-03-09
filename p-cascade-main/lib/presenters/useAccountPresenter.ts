import { useMemo, useCallback, useState } from 'react'
import { useAuthStore } from '@/features/auth'
import { usePostsStore } from '@/features/posts'
import { filterPostsByUser, sortPostsByDate } from '@/lib/services'
import { canPerform } from '@/lib/rules'
import { formatRelativeTime } from '@/lib/utils'
import type { DisplayPost } from '@/lib/types'

export function useAccountPresenter() {
  // Get data
  const user = useAuthStore(state => state.user)
  const posts = usePostsStore(state => state.posts)
  const logout = useAuthStore(state => state.logout)
  const updateProfile = useAuthStore(state => state.updateProfile)
  
  // Dialog state
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  
  // Check permissions
  const canEditProfile = useMemo(() =>
    canPerform(user, 'profile:edit'),
    [user]
  )
  
  // Get user's posts
  const userPosts = useMemo(() => 
    user ? filterPostsByUser(posts, user.id) : [],
    [posts, user]
  )
  
  // Format user's posts for display
  const displayUserPosts = useMemo(() =>
    sortPostsByDate(userPosts, 'desc').map(post => ({
      ...post,
      formattedDate: formatRelativeTime(post.createdAt),
      canEdit: canPerform(user, 'post:edit', post),
      canDelete: canPerform(user, 'post:delete', post),
      canChangeStatus: canPerform(user, 'post:changeStatus')
    }) as DisplayPost),
    [userPosts, user]
  )
  
  // Format display data
  const displayUser = useMemo(() => {
    if (!user) return null
    
    return {
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      initials: user.name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2),
      avatar: user.avatar,
      memberSince: user.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        year: 'numeric'
      }) : undefined
    }
  }, [user])
  
  // Calculate basic stats
  const stats = useMemo(() => {
    const totalPosts = userPosts.length
    const resolvedPosts = userPosts.filter(post => post.status === 'resolved').length
    const pendingPosts = userPosts.filter(post => post.status !== 'resolved').length
    
    return {
      totalPosts,
      resolvedPosts,
      pendingPosts
    }
  }, [userPosts])
  
  // Logout handler with confirmation
  const handleLogout = useCallback(async () => {
    const confirmed = window.confirm('Do you really want to log out?')
    if (confirmed) {
      await logout()
    }
  }, [logout])

  // Edit profile dialog handlers
  const handleOpenEditDialog = useCallback(() => {
    setIsEditDialogOpen(true)
  }, [])

  const handleEditDialogOpenChange = useCallback((open: boolean) => {
    setIsEditDialogOpen(open)
  }, [])

  const handleUpdateProfile = useCallback(async (data: { name: string; avatar?: string | null }) => {
    await updateProfile(data)
  }, [updateProfile])
  
  return {
    user: displayUser,
    stats,
    posts: displayUserPosts,
    canEditProfile,
    isLoading: !user,
    handleLogout,
    isEditDialogOpen,
    handleOpenEditDialog,
    handleEditDialogOpenChange,
    handleUpdateProfile
  }
}



