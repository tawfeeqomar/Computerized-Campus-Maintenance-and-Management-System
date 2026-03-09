import { create } from 'zustand'
import { AuthUser } from '@/lib/types'

export interface AuthState {
  // State
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  initialized: boolean

  // Actions
  setUser: (user: AuthUser | null) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  setAuthenticated: (authenticated: boolean) => void
  reset: () => void

  // Async actions
  loadUser: () => Promise<void>
  saveUser: (user: AuthUser) => Promise<void>
  clearUser: () => Promise<void>
  login: (email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  updateProfile: (data: { name: string; avatar?: string | null }) => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  // Initial state
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  initialized: false,

  // Actions
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),
  setAuthenticated: (authenticated) => set({ isAuthenticated: authenticated }),
  reset: () => set({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    error: null,
    initialized: false
  }),

  // Async actions
  login: async (email, password) => {
    set({ isLoading: true, error: null })
    
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Login failed' }))
        throw new Error(errorData.error || 'Login failed')
      }
      
      const data = await response.json()
      
      // Store token
      if (typeof window !== 'undefined' && data.data?.token) {
        localStorage.setItem('token', data.data.token)
      }
      
      // Set user
      if (data.data?.user) {
        set({ 
          user: data.data.user, 
          isAuthenticated: true,
          isLoading: false 
        })
      } else {
        throw new Error('No user data received')
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Login failed',
        isLoading: false 
      })
      throw error
    }
  },

  loadUser: async () => {
    set({ isLoading: true, error: null })
    
    try {
      // Client-side only: Check localStorage for token
      const token = typeof window !== 'undefined' 
        ? localStorage.getItem('token') 
        : null
        
      if (token) {
        // Fetch user from API
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
        if (response.ok) {
          const data = await response.json()
          set({ 
            user: data.data?.user, 
            isAuthenticated: true,
            initialized: true,
            isLoading: false 
          })
        } else {
          // Handle 401 - Clear invalid token
          if (response.status === 401) {
            if (typeof window !== 'undefined') {
              localStorage.removeItem('token')
            }
          }
          set({ initialized: true, isLoading: false })
        }
      } else {
        set({ initialized: true, isLoading: false })
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to load user',
        initialized: true,
        isLoading: false 
      })
    }
  },

  saveUser: async (user: AuthUser) => {
    set({ user, isAuthenticated: true })
  },

  clearUser: async () => {
    // Client-side only: Remove token from localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
    }
    
    set({ 
      user: null, 
      isAuthenticated: false,
      error: null 
    })
  },

  logout: async () => {
    // Get token BEFORE removing it
    const token = typeof window !== 'undefined' 
      ? localStorage.getItem('token') 
      : null
    
    // Clear token from localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
    }
    
    // Call logout API endpoint (optional - for server-side session cleanup)
    try {
      if (token) {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        })
      }
    } catch (error) {
      // Silently fail - local logout still works
      console.error('Logout API call failed:', error)
    }
    
    // Reset all auth state
    set({ 
      user: null, 
      isAuthenticated: false,
      isLoading: false,
      error: null,
      initialized: false
    })
  },

  updateProfile: async (data) => {
    set({ isLoading: true, error: null })
    
    try {
      const token = typeof window !== 'undefined' 
        ? localStorage.getItem('token') 
        : null

      if (!token) {
        throw new Error('Not authenticated')
      }

      const response = await fetch('/api/users/me', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Update failed' }))
        throw new Error(errorData.error || 'Failed to update profile')
      }

      const responseData = await response.json()

      // Update user in store
      if (responseData.data?.user) {
        set({ 
          user: responseData.data.user, 
          isAuthenticated: true,
          isLoading: false 
        })
      } else {
        throw new Error('No user data received')
      }
    } catch (error) {
      set({ 
        error: error instanceof Error ? error.message : 'Failed to update profile',
        isLoading: false 
      })
      throw error
    }
  }
}))



