import { create } from 'zustand'
import { PostWithAuthor, CreatePostData } from '@/lib/types'

export interface PostsState {
  // State - store posts with author info from API
  posts: PostWithAuthor[]
  isLoading: boolean
  error: string | null
  selectedPostId: string | null

  // Actions
  setPosts: (posts: PostWithAuthor[]) => void
  addPost: (post: PostWithAuthor) => void
  updatePost: (id: string, data: Partial<PostWithAuthor>) => void
  removePost: (id: string) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setSelectedPost: (id: string | null) => void

  // Async actions
  fetchPosts: () => Promise<void>
  createPost: (postData: CreatePostData) => Promise<void>
  editPost: (id: string, data: Partial<CreatePostData>) => Promise<void>
  deletePost: (id: string) => Promise<void>
  changePostStatus: (id: string, status: 'posted' | 'working' | 'resolved') => Promise<void>
  assignPost: (id: string, assignedTo: string | null) => Promise<void>
  completePost: (id: string, completionNotes?: string) => Promise<void>
  
  // Simple getters
  getPostById: (id: string) => PostWithAuthor | undefined
  getAllPosts: () => PostWithAuthor[]
}

export const usePostsStore = create<PostsState>((set, get) => ({
  // Initial state
  posts: [],
  isLoading: false,
  error: null,
  selectedPostId: null,

  // Actions
  setPosts: (posts) => set({ posts }),
  
  addPost: (post) => set((state) => ({ 
    posts: [post, ...state.posts] 
  })),

  updatePost: (id, data) => set((state) => ({
    posts: state.posts.map(post => 
      post.id === id ? { ...post, ...data } : post
    )
  })),

  removePost: (id) => set((state) => ({
    posts: state.posts.filter(post => post.id !== id)
  })),

  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setSelectedPost: (id) => set({ selectedPostId: id }),

  // Async actions
  fetchPosts: async () => {
    set({ isLoading: true, error: null })
    
    try {
      const token = typeof window !== 'undefined' 
        ? localStorage.getItem('token') 
        : null
      
      const response = await fetch('/api/posts', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      
      if (response.ok) {
        const data = await response.json()
        set({ posts: data.data?.posts || [], isLoading: false })
      } else {
        // Handle 401 - Unauthorized
        if (response.status === 401) {
          // Clear token and reset state
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token')
          }
          throw new Error('Session expired. Please login again.')
        }
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Failed to fetch posts')
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to fetch posts',
        isLoading: false 
      })
    }
  },

  createPost: async (postData) => {
    set({ isLoading: true, error: null })
    
    try {
      const token = typeof window !== 'undefined' 
        ? localStorage.getItem('token') 
        : null
      
      // NOTE: Files must be uploaded first to get URLs before creating post
      // This function expects postData.images to already be URLs (string[])
      const response = await fetch('/api/posts', {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify(postData)
      })
      
      if (response.ok) {
        const data = await response.json()
        // Only add post if it exists
        if (data.data?.post) {
          set((state) => ({ 
            posts: [data.data.post, ...state.posts],
            isLoading: false 
          }))
        } else {
          set({ isLoading: false })
        }
      } else {
        // Handle 401 - Unauthorized
        if (response.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token')
          }
          throw new Error('Session expired. Please login again.')
        }
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Failed to create post')
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to create post',
        isLoading: false 
      })
    }
  },

  editPost: async (id, data) => {
    set({ isLoading: true, error: null })
    
    try {
      const token = typeof window !== 'undefined' 
        ? localStorage.getItem('token') 
        : null
      
      const response = await fetch(`/api/posts/${id}`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify(data)
      })
      
      if (response.ok) {
        const result = await response.json()
        // Update the post in state
        if (result.data?.post) {
          set((state) => ({
            posts: state.posts.map(post => 
              post.id === id ? result.data.post : post
            ),
            isLoading: false 
          }))
        } else {
          set({ isLoading: false })
        }
      } else {
        // Handle 401 - Unauthorized
        if (response.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token')
          }
          throw new Error('Session expired. Please login again.')
        }
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Failed to update post')
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update post',
        isLoading: false 
      })
      throw error
    }
  },

  deletePost: async (id) => {
    set({ isLoading: true, error: null })
    
    try {
      const token = typeof window !== 'undefined' 
        ? localStorage.getItem('token') 
        : null
      
      const response = await fetch(`/api/posts/${id}`, {
        method: 'DELETE',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json' 
        }
      })
      
      if (response.ok) {
        // Remove the post from state
        set((state) => ({
          posts: state.posts.filter(post => post.id !== id),
          isLoading: false 
        }))
      } else {
        // Handle 401 - Unauthorized
        if (response.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token')
          }
          throw new Error('Session expired. Please login again.')
        }
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Failed to delete post')
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to delete post',
        isLoading: false 
      })
      throw error
    }
  },

  changePostStatus: async (id, status) => {
    set({ isLoading: true, error: null })
    
    try {
      const token = typeof window !== 'undefined' 
        ? localStorage.getItem('token') 
        : null
      
      const response = await fetch(`/api/posts/${id}`, {
        method: 'PATCH',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ status })
      })
      
      if (response.ok) {
        const result = await response.json()
        // Update the post status in state
        if (result.data?.post) {
          set((state) => ({
            posts: state.posts.map(post => 
              post.id === id ? { ...post, ...result.data.post } : post
            ),
            isLoading: false 
          }))
        } else {
          set({ isLoading: false })
        }
      } else {
        // Handle 401 - Unauthorized
        if (response.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token')
          }
          throw new Error('Session expired. Please login again.')
        }
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Failed to change status')
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to change status',
        isLoading: false 
      })
      throw error
    }
  },

  assignPost: async (id, assignedTo) => {
    set({ isLoading: true, error: null })
    
    try {
      const token = typeof window !== 'undefined' 
        ? localStorage.getItem('token') 
        : null
      
      const response = await fetch(`/api/posts/${id}/assign`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ assignedTo })
      })
      
      if (response.ok) {
        const result = await response.json()
        // Update the post with assignment data
        if (result.data?.post) {
          set((state) => ({
            posts: state.posts.map(post => 
              post.id === id ? { ...post, ...result.data.post } : post
            ),
            isLoading: false 
          }))
        } else {
          set({ isLoading: false })
        }
      } else {
        // Handle 401 - Unauthorized
        if (response.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token')
          }
          throw new Error('Session expired. Please login again.')
        }
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Failed to assign post')
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to assign post',
        isLoading: false 
      })
      throw error
    }
  },

  completePost: async (id, completionNotes) => {
    set({ isLoading: true, error: null })
    
    try {
      const token = typeof window !== 'undefined' 
        ? localStorage.getItem('token') 
        : null
      
      const response = await fetch(`/api/posts/${id}/complete`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json' 
        },
        body: JSON.stringify({ completionNotes: completionNotes || '' })
      })
      
      if (response.ok) {
        const result = await response.json()
        // Update the post with completion data
        if (result.data?.post) {
          set((state) => ({
            posts: state.posts.map(post => 
              post.id === id ? { ...post, ...result.data.post } : post
            ),
            isLoading: false 
          }))
        } else {
          set({ isLoading: false })
        }
      } else {
        // Handle 401 - Unauthorized
        if (response.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token')
          }
          throw new Error('Session expired. Please login again.')
        }
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Failed to complete post')
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to complete post',
        isLoading: false 
      })
      throw error
    }
  },

  // Getters
  getPostById: (id) => {
    return get().posts.find(post => post.id === id)
  },

  getAllPosts: () => {
    return get().posts
  }
}))



