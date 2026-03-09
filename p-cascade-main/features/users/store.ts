import { create } from 'zustand'
import { AuthUser } from '@/lib/types'

export interface UsersState {
  // State
  users: AuthUser[]
  isLoading: boolean
  error: string | null

  // Actions
  setUsers: (users: AuthUser[]) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void

  // Async actions
  fetchUsers: (role?: 'student' | 'hod' | 'department', department?: string) => Promise<void>
}

export const useUsersStore = create<UsersState>((set, get) => ({
  // Initial state
  users: [],
  isLoading: false,
  error: null,

  // Actions
  setUsers: (users) => set({ users }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  // Async actions
  fetchUsers: async (role, department) => {
    set({ isLoading: true, error: null })

    try {
      const token = typeof window !== 'undefined'
        ? localStorage.getItem('token')
        : null

      // Build query params
      const params = new URLSearchParams()
      if (role) params.append('role', role)
      if (department) params.append('department', department)
      const queryString = params.toString()
      const url = `/api/users${queryString ? `?${queryString}` : ''}`

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        const data = await response.json()
        set({ users: data.data?.users || [], isLoading: false })
      } else {
        // Handle 401 - Unauthorized
        if (response.status === 401) {
          if (typeof window !== 'undefined') {
            localStorage.removeItem('token')
          }
          throw new Error('Session expired. Please login again.')
        }
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Failed to fetch users')
      }
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to fetch users',
        isLoading: false
      })
      throw error
    }
  }
}))

