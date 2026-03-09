import { useState, useCallback, useEffect } from 'react'
import { useAuthStore } from '@/features/auth'
import { usePostsStore } from '@/features/posts'
import { validatePost } from '@/lib/rules'
import { getFormFields } from '@/lib/registry'
import type { CreatePostData } from '@/lib/types'

export function useCreatePostPresenter(editPostId?: string | null) {
  // Get user from store
  const user = useAuthStore(state => state.user)
  const createPost = usePostsStore(state => state.createPost)
  const editPost = usePostsStore(state => state.editPost)
  const getPostById = usePostsStore(state => state.getPostById)
  const isLoading = usePostsStore(state => state.isLoading)
  
  // Form state
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [initialData, setInitialData] = useState<Partial<CreatePostData>>({})
  
  // Get form fields from registry
  const fields = getFormFields('createPost')
  
  // Load post data if in edit mode
  useEffect(() => {
    if (editPostId) {
      const post = getPostById(editPostId)
      if (post) {
        const data: Partial<CreatePostData> = {
          title: post.title,
          description: post.description
        }
        if (post.roomNumber) {
          data.roomNumber = post.roomNumber
        }
        setInitialData(data)
      }
    }
  }, [editPostId, getPostById])
  
  // Validate form
  const validateForm = useCallback((data: CreatePostData) => {
    const result = validatePost(data)
    return result
  }, [])
  
  // Handle submit
  const handleSubmit = useCallback(async (data: CreatePostData) => {
    if (!user) {
      return { success: false, error: 'Not authenticated' }
    }
    
    setErrors({})
    
    try {
      // Validate
      const validation = validateForm(data)
      if (!validation.isValid) {
        setErrors(validation.errors)
        return { success: false, errors: validation.errors }
      }
      
      // Create or update post based on mode
      if (editPostId) {
        await editPost(editPostId, data)
      } else {
        await createPost(data)
      }
      
      return { success: true }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save post'
      setErrors({ submit: message })
      return { success: false, error: message }
    }
  }, [user, createPost, editPost, editPostId, validateForm])
  
  return {
    fields,
    canCreate: !!user,
    isSubmitting: isLoading,
    errors,
    handleSubmit,
    validateForm,
    isEditMode: !!editPostId,
    initialData
  }
}



