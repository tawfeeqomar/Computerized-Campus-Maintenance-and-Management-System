import { useState, useCallback } from 'react'
import { useAuthStore } from '@/features/auth'
import { usePostsStore } from '@/features/posts'
import { addToast } from '@/components/ui/toaster'
import type { Post } from '@/lib/types'

export function usePostActions() {
  const user = useAuthStore(state => state.user)
  const deletePost = usePostsStore(state => state.deletePost)
  const editPost = usePostsStore(state => state.editPost)
  const isLoading = usePostsStore(state => state.isLoading)
  
  const [isDeleting, setIsDeleting] = useState(false)
  const [isEditing, setIsEditing] = useState(false)

  const handleDelete = useCallback(async (post: Post) => {
    if (!user) {
      addToast({
        title: 'Error',
        description: 'You must be logged in to delete posts',
        variant: 'destructive'
      })
      return
    }

    // Check if user can delete this post
    if (post.authorId !== user.id) {
      addToast({
        title: 'Permission Denied',
        description: 'You can only delete your own posts',
        variant: 'destructive'
      })
      return
    }

    // Confirm deletion
    if (!confirm(`Are you sure you want to delete "${post.title}"? This action cannot be undone.`)) {
      return
    }

    setIsDeleting(true)

    try {
      await deletePost(post.id)
      addToast({
        title: 'Post Deleted',
        description: 'Your post has been successfully deleted'
      })
    } catch (error) {
      addToast({
        title: 'Delete Failed',
        description: error instanceof Error ? error.message : 'Failed to delete post',
        variant: 'destructive'
      })
    } finally {
      setIsDeleting(false)
    }
  }, [user, deletePost])

  const handleEdit = useCallback(async (post: Post, onNavigate?: (view: string) => void) => {
    if (!user) {
      addToast({
        title: 'Error',
        description: 'You must be logged in to edit posts',
        variant: 'destructive'
      })
      return
    }

    // Check if user can edit this post
    if (post.authorId !== user.id) {
      addToast({
        title: 'Permission Denied',
        description: 'You can only edit your own posts',
        variant: 'destructive'
      })
      return
    }

    // Navigate to edit page (or trigger edit mode)
    // For now, we'll just show a message that edit is ready
    // The actual navigation will be handled by the caller
    if (onNavigate) {
      onNavigate(`edit-${post.id}`)
    }
  }, [user])

  const handleUpdate = useCallback(async (id: string, data: any) => {
    setIsEditing(true)

    try {
      await editPost(id, data)
      addToast({
        title: 'Post Updated',
        description: 'Your post has been successfully updated'
      })
      return { success: true }
    } catch (error) {
      addToast({
        title: 'Update Failed',
        description: error instanceof Error ? error.message : 'Failed to update post',
        variant: 'destructive'
      })
      return { success: false, error: error instanceof Error ? error.message : 'Failed to update post' }
    } finally {
      setIsEditing(false)
    }
  }, [editPost])

  return {
    handleDelete,
    handleEdit,
    handleUpdate,
    isDeleting,
    isEditing,
    isLoading
  }
}
